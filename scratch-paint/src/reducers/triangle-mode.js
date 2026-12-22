import log from '../log/log';

const CHANGE_TRIANGLE_SIDE_COUNT = 'scratch-paint/triangle-mode/CHANGE_TRIANGLE_SIDE_COUNT';
<<<<<<< HEAD
const CHANGE_TRIANGLE_SPOKE_RATIO = 'scratch-paint/triangle-mode/CHANGE_TRIANGLE_SPOKE_RATIO';
const initialState = { sideCount: 3, spokeRatio: 1 };

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    let { sideCount, spokeRatio } = state;
    switch (action.type) {
        case CHANGE_TRIANGLE_SIDE_COUNT:
            if (isNaN(action.sideCount)) {
                log.warn(`Invalid side count: ${action.sideCount}`);
                return state;
            }
            return { sideCount: Math.floor(Math.max(3, action.sideCount)), spokeRatio };
        case CHANGE_TRIANGLE_SPOKE_RATIO:
            if (isNaN(action.spokeRatio)) {
                log.warn(`Invalid spoke ratio: ${action.spokeRatio}`);
                return state;
            }
            return { sideCount, spokeRatio: Math.max(0.01, action.spokeRatio) };
=======
const CHANGE_TRIANGLE_POINT_COUNT = 'scratch-paint/triangle-mode/CHANGE_TRIANGLE_POINT_COUNT';
const initialState = { trianglePolyCount: 3, trianglePointCount: 1 };

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
        case CHANGE_TRIANGLE_SIDE_COUNT:
            if (isNaN(action.trianglePolyCount)) {
                log.warn(`Invalid side count: ${action.trianglePolyCount}`);
                return state;
            }
            return { trianglePolyCount: Math.floor(Math.max(3, action.trianglePolyCount)), trianglePointCount: state.trianglePointCount };

        case CHANGE_TRIANGLE_POINT_COUNT:
            if (isNaN(action.trianglePointCount)) {
                log.warn(`Invalid spike ratio: ${action.trianglePointCount}`);
                return state;
            }
            return { trianglePointCount: Math.max(0.01, action.trianglePointCount), trianglePolyCount: state.trianglePolyCount };
>>>>>>> origin/dx
        default:
            return state;
    }
};

// Action creators ===================================
<<<<<<< HEAD
const changeSideCount = function (sideCount) {
    return {
        type: CHANGE_TRIANGLE_SIDE_COUNT,
        sideCount: sideCount
    };
};

const changeSpokeRatio = function (spokeRatio) {
    return {
        type: CHANGE_TRIANGLE_SPOKE_RATIO,
        spokeRatio: spokeRatio
=======
const changeTrianglePolyCount = function (trianglePolyCount) {
    return {
        type: CHANGE_TRIANGLE_SIDE_COUNT,
        trianglePolyCount: trianglePolyCount
    };
};

const changeTrianglePointCount = function (trianglePointCount) {
    return {
        type: CHANGE_TRIANGLE_POINT_COUNT,
        trianglePointCount: trianglePointCount
>>>>>>> origin/dx
    };
};

export {
    reducer as default,
<<<<<<< HEAD
    changeSideCount,
    changeSpokeRatio
=======
    changeTrianglePolyCount,
    changeTrianglePointCount
>>>>>>> origin/dx
};
