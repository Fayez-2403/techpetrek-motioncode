"""Project B, step 2: house.json -> house.ifc (IFC4, IfcOpenShell API; lengths authored in metres, file unit mm).
    python -P build_ifc.py
Walls are IfcWall with IfcOpeningElement voids; doors/windows fill the openings; one IfcSlab floor; one IfcSpace per room."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
from common import load, save, run
from geom import wall_frame, openings_on, room_area_m2
import ifcopenshell
import ifcopenshell.api.root as root, ifcopenshell.api.unit as unit, ifcopenshell.api.context as context
import ifcopenshell.api.aggregate as aggregate, ifcopenshell.api.spatial as spatial, ifcopenshell.api.geometry as geometry
import ifcopenshell.api.feature as feature, ifcopenshell.api.pset as pset

OUT = os.path.join(HERE, 'exports'); os.makedirs(OUT, exist_ok=True)
M = 0.001   # mm -> m


def placement(ox, oy, oz, ux, uy):
    m = np.eye(4); m[:3, 0] = [ux, uy, 0]; m[:3, 1] = [-uy, ux, 0]; m[:3, 2] = [0, 0, 1]; m[:3, 3] = [ox, oy, oz]; return m


def main():
    house = load(os.path.join(HERE, 'house.json')); H = house['wall_height'] * M
    with run('B_plan_bim', 'build_ifc') as rec:
        f = ifcopenshell.file(schema='IFC4')
        project = root.create_entity(f, ifc_class='IfcProject', name=house['name'])
        unit.assign_unit(f, length={'is_metric': True, 'raw': 'MILLIMETERS'})
        model = context.add_context(f, context_type='Model')
        body = context.add_context(f, context_type='Model', context_identifier='Body', target_view='MODEL_VIEW', parent=model)
        site = root.create_entity(f, ifc_class='IfcSite', name='Demo site (fictional)')
        bldg = root.create_entity(f, ifc_class='IfcBuilding', name='Demo 1BHK')
        storey = root.create_entity(f, ifc_class='IfcBuildingStorey', name='Ground floor')
        aggregate.assign_object(f, products=[site], relating_object=project)
        aggregate.assign_object(f, products=[bldg], relating_object=site)
        aggregate.assign_object(f, products=[storey], relating_object=bldg)
        counts = dict(walls=0, openings=0, doors=0, windows=0, spaces=0, slabs=0)
        for w in house['walls']:
            fr = wall_frame(w); t = fr['t'] * M
            wall = root.create_entity(f, ifc_class='IfcWall', name=w['id'], predefined_type='SOLIDWALL')
            geometry.edit_object_placement(f, product=wall, matrix=placement((fr['ax'] - fr['nx'] * fr['t'] / 2) * M, (fr['ay'] - fr['ny'] * fr['t'] / 2) * M, 0, fr['ux'], fr['uy']))
            geometry.assign_representation(f, product=wall, representation=geometry.add_wall_representation(f, context=body, length=fr['L'] * M, height=H, thickness=t))
            spatial.assign_container(f, products=[wall], relating_structure=storey)
            ps = pset.add_pset(f, product=wall, name='Pset_WallCommon'); pset.edit_pset(f, pset=ps, properties={'IsExternal': w['kind'] == 'exterior', 'Reference': w['id']})
            counts['walls'] += 1
            for o in openings_on(house, w['id']):
                sill = o.get('sill', 0) * M; ow, oh = o['width'] * M, o['height'] * M
                ox = fr['ax'] + fr['ux'] * o['at'] - fr['nx'] * (fr['t'] / 2 + 50); oy = fr['ay'] + fr['uy'] * o['at'] - fr['ny'] * (fr['t'] / 2 + 50)
                op = root.create_entity(f, ifc_class='IfcOpeningElement', name=f"{o['id']} opening")
                geometry.edit_object_placement(f, product=op, matrix=placement(ox * M, oy * M, sill, fr['ux'], fr['uy']))
                geometry.assign_representation(f, product=op, representation=geometry.add_wall_representation(f, context=body, length=ow, height=oh, thickness=t + 0.1))
                feature.add_feature(f, feature=op, element=wall); counts['openings'] += 1
                fx = fr['ax'] + fr['ux'] * o['at'] - fr['nx'] * fr['t'] / 2; fy = fr['ay'] + fr['uy'] * o['at'] - fr['ny'] * fr['t'] / 2
                if o['type'] == 'door':
                    el = root.create_entity(f, ifc_class='IfcDoor', name=o['name'], predefined_type='DOOR')
                    el.OverallWidth, el.OverallHeight = o['width'], o['height']
                    rep = geometry.add_door_representation(f, context=body, overall_height=o['height'], overall_width=o['width'],   # project units (mm): this API does NOT take SI
                                                       operation_type='SINGLE_SWING_LEFT',
                                                      lining_properties={'LiningDepth': fr['t'], 'ThresholdDepth': fr['t']})   # lining = full wall depth, so both casings sit on the wall faces
                    counts['doors'] += 1
                else:
                    el = root.create_entity(f, ifc_class='IfcWindow', name=o['id'], predefined_type='WINDOW')
                    el.OverallWidth, el.OverallHeight = o['width'], o['height']
                    rep = geometry.add_window_representation(f, context=body, overall_height=o['height'], overall_width=o['width'],   # project units (mm)
                                                         partition_type='SINGLE_PANEL')
                    counts['windows'] += 1
                geometry.edit_object_placement(f, product=el, matrix=placement(fx * M, fy * M, sill, fr['ux'], fr['uy']))
                geometry.assign_representation(f, product=el, representation=rep)
                feature.add_filling(f, opening=op, element=el)
                spatial.assign_container(f, products=[el], relating_structure=storey)
        # floor slab under the outer faces
        slab = root.create_entity(f, ifc_class='IfcSlab', name='Ground slab', predefined_type='FLOOR')
        geometry.edit_object_placement(f, product=slab, matrix=placement(0, 0, -house['slab_depth'] * M, 1, 0))
        geometry.assign_representation(f, product=slab, representation=geometry.add_slab_representation(
            f, context=body, depth=house['slab_depth'] * M, polyline=[(-0.115, -0.115), (9.115, -0.115), (9.115, 7.115), (-0.115, 7.115)]))
        spatial.assign_container(f, products=[slab], relating_structure=storey); counts['slabs'] += 1
        for r in house['rooms']:
            sp = root.create_entity(f, ifc_class='IfcSpace', name=r['id'], predefined_type='INTERNAL'); sp.LongName = r['name']
            geometry.edit_object_placement(f, product=sp, matrix=placement(0, 0, 0, 1, 0))
            geometry.assign_representation(f, product=sp, representation=geometry.add_slab_representation(
                f, context=body, depth=H, polyline=[(r['x0'] * M, r['y0'] * M), (r['x1'] * M, r['y0'] * M), (r['x1'] * M, r['y1'] * M), (r['x0'] * M, r['y1'] * M)]))
            aggregate.assign_object(f, products=[sp], relating_object=storey)
            q = pset.add_qto(f, product=sp, name='Qto_SpaceBaseQuantities'); pset.edit_qto(f, qto=q, properties={'NetFloorArea': round(room_area_m2(r), 4)})   # IfcElementQuantity, m2
            counts['spaces'] += 1
        path = os.path.join(OUT, 'house.ifc'); f.write(path)
        rec.update(counts); save(os.path.join(OUT, 'ifc_report.json'), dict(counts, schema='IFC4', length_unit='MILLIMETRE'))
    print(counts)


if __name__ == '__main__':
    main()
