import keyMirror from 'keymirror';

const brushShapesObj = {
    CIRCLE: null,
    SQUARE: null
};
const BrushShapes = keyMirror(brushShapesObj);

export {
    BrushShapes as default
};
