import BrushShapes from '../lib/brush-shapes';
import log from '../log/log';

const CHANGE_BRUSH_SIZE = 'scratch-paint/brush-mode/CHANGE_BRUSH_SIZE';
<<<<<<< HEAD
const CHANGE_BRUSH_SMOOTHING_SIZE = 'scratch-paint/brush-mode/CHANGE_BRUSH_SMOOTHING_SIZE';
const CHANGE_BRUSH_SHAPE = 'scratch-paint/brush-mode/CHANGE_BRUSH_SHAPE';
const TOGGLE_BRUSH_PRESSURE = 'scratch-paint/brush-mode/TOGGLE_BRUSH_PRESSURE';
const initialState = {
    brushSize: 10,
    smoothingSize: 10,
    brushShape: BrushShapes.CIRCLE,
    pressureEnabled: false
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    let {brushSize, smoothingSize, brushShape, pressureEnabled} = state;
=======
const CHANGE_SIMPLIFY_SIZE = 'scratch-paint/brush-mode/CHANGE_SIMPLIFY_SIZE';
const CHANGE_BRUSH_TYPE = 'scratch-paint/brush-mode/CHANGE_BRUSH_TYPE';
const initialState = { brushSize: 10, simplifySize: 10, brushType: "CIRCLE" };

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    let {simplifySize, brushSize, brushType} = state;
>>>>>>> origin/dx
    switch (action.type) {
        case CHANGE_BRUSH_SIZE:
            if (isNaN(action.brushSize)) {
                log.warn(`Invalid brush size: ${action.brushSize}`);
                return state;
            }
<<<<<<< HEAD
            return { brushSize: Math.max(1, action.brushSize), smoothingSize, brushShape, pressureEnabled };
        case CHANGE_BRUSH_SMOOTHING_SIZE:
            if (isNaN(action.smoothingSize)) {
                log.warn(`Invalid smoothing setting: ${action.smoothingSize}`);
                return state;
            }
            return { brushSize, smoothingSize: Math.max(0, action.smoothingSize), brushShape, pressureEnabled };
        case CHANGE_BRUSH_SHAPE:
            if (!(action.brushShape in BrushShapes)) {
                log.warn(`Invalid brush shape: ${action.brushShape}`);
                return state;
            }
            return { brushSize, smoothingSize, brushShape: action.brushShape, pressureEnabled };
        case TOGGLE_BRUSH_PRESSURE:
            return { brushSize, smoothingSize, brushShape, pressureEnabled: !pressureEnabled };
=======
            return { brushSize: Math.max(1, action.brushSize), simplifySize, brushType };
        case CHANGE_SIMPLIFY_SIZE:
            if (isNaN(action.simplifySize)) {
                log.warn(`Invalid simplify setting: ${action.simplifySize}`);
                return state;
            }
            return { brushSize, simplifySize: Math.max(0, action.simplifySize), brushType };
        case CHANGE_BRUSH_TYPE:
            return { brushSize, simplifySize, brushType: String(action.brush) };
>>>>>>> origin/dx
        default:
            return state;
    }
};

// Action creators ==================================
const changeBrushSize = function (brushSize) {
    return {
        type: CHANGE_BRUSH_SIZE,
        brushSize: brushSize
    };
};

<<<<<<< HEAD
const changeSmoothingSize = function (smoothingSize) {
    return {
        type: CHANGE_BRUSH_SMOOTHING_SIZE,
        smoothingSize: smoothingSize
    };
};

const changeBrushShape = function (shape) {
    return {
        type: CHANGE_BRUSH_SHAPE,
        brushShape: shape
    };
};

const toggleBrushPressure = function () {
    return {
        type: TOGGLE_BRUSH_PRESSURE
=======
const changeSimplifySize = function (simplifySize) {
    return {
        type: CHANGE_SIMPLIFY_SIZE,
        simplifySize: simplifySize
    };
};

const setBrushType = function (type) {
    return {
        type: CHANGE_BRUSH_TYPE,
        brush: type
>>>>>>> origin/dx
    };
};

export {
    reducer as default,
    changeBrushSize,
<<<<<<< HEAD
    changeSmoothingSize,
    changeBrushShape,
    toggleBrushPressure,
};
=======
    changeSimplifySize,
    setBrushType,
};
>>>>>>> origin/dx
