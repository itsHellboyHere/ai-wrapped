// SlideDecor — rotating shape and drifting outlined word behind each slide.
import { SHAPES, SHAPE_POS, GHOST_WORDS } from '@/lib/theme';

export default function SlideDecor({ index, word }) {
  return (
    <>
      <div
        className="shape"
        style={{ ...SHAPE_POS[index], aspectRatio: '1' }}
        // static SVG strings defined in lib/theme.js (no user content)
        dangerouslySetInnerHTML={{ __html: SHAPES[index] }}
      />
      <div className="ghost-word" aria-hidden="true">{word || GHOST_WORDS[index]}</div>
    </>
  );
}
