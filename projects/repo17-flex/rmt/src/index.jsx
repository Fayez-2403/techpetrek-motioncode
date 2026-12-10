import { registerRoot, Composition } from 'remotion';
import { Stars } from './Stars.jsx';

// Remotion: videos written as React code. One composition: the 17 repos' real GitHub stars (docs/repos.json) as a bar race.
const Root = () => (
  <Composition id="Stars" component={Stars} durationInFrames={90} fps={30} width={960} height={540} />
);
registerRoot(Root);
