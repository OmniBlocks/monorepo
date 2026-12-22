import paper from '@turbowarp/paper';
import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import bindAll from 'lodash.bindall';
import Modes from '../lib/modes';
import { MIXED } from '../helper/style-path';
import ColorStyleProptype from '../lib/color-style-proptype';
import GradientTypes from '../lib/gradient-types';

import { changeFillColor, clearFillGradient, DEFAULT_COLOR } from '../reducers/fill-style';
import { changeStrokeColor, clearStrokeGradient } from '../reducers/stroke-style';
import { changeMode } from '../reducers/modes';
import { clearSelectedItems, setSelectedItems } from '../reducers/selected-items';
import { setCursor } from '../reducers/cursor';
<<<<<<< HEAD
import { changeSideCount, changeSpokeRatio } from '../reducers/triangle-mode';
=======
import { changeTrianglePolyCount, changeTrianglePointCount } from '../reducers/triangle-mode';
>>>>>>> origin/dx

import { clearSelection, getSelectedLeafItems } from '../helper/selection';
import TriangleTool from '../helper/tools/triangle-tool';
import TriangleModeComponent from '../components/triangle-mode/triangle-mode.jsx';

class TriangleMode extends React.Component {
    constructor(props) {
        super(props);
        bindAll(this, [
            'activateTool',
            'deactivateTool',
            'validateColorState'
        ]);
    }
    componentDidMount() {
        if (this.props.isTriangleModeActive) {
            this.activateTool(this.props);
        }
    }
    componentWillReceiveProps(nextProps) {
        if (this.tool && nextProps.colorState !== this.props.colorState) {
            this.tool.setColorState(nextProps.colorState);
        }
        if (this.tool && nextProps.selectedItems !== this.props.selectedItems) {
            this.tool.onSelectionChanged(nextProps.selectedItems);
        }
        if (this.tool && nextProps.sideCount !== this.props.sideCount) {
            this.tool.setSideCount(nextProps.sideCount);
        }
<<<<<<< HEAD
        if (this.tool && nextProps.spokeRatio !== this.props.spokeRatio) {
            this.tool.setSpokeRatio(nextProps.spokeRatio);
=======
        if (this.tool && nextProps.pointCount !== this.props.pointCount) {
            this.tool.setPointCount(nextProps.pointCount);
>>>>>>> origin/dx
        }

        if (nextProps.isTriangleModeActive && !this.props.isTriangleModeActive) {
            this.activateTool();
        } else if (!nextProps.isTriangleModeActive && this.props.isTriangleModeActive) {
            this.deactivateTool();
        }
    }
    shouldComponentUpdate(nextProps) {
        return nextProps.isTriangleModeActive !== this.props.isTriangleModeActive;
    }
    componentWillUnmount() {
        if (this.tool) {
            this.deactivateTool();
        }
    }
    activateTool() {
        clearSelection(this.props.clearSelectedItems);
        this.validateColorState();

        if (typeof this.props.sideCount !== "number") {
            this.props.onSetSideCount(3);
        }
<<<<<<< HEAD
        if (typeof this.props.spokeRatio !== "number") {
            this.props.onSetSpokeRatio(1);
=======
        if (typeof this.props.pointCount !== "number") {
            this.props.onSetPointCount(1);
>>>>>>> origin/dx
        }

        this.tool = new TriangleTool(
            this.props.setSelectedItems,
            this.props.clearSelectedItems,
            this.props.setCursor,
            this.props.onUpdateImage
        );
        this.tool.setSideCount(this.props.sideCount);
<<<<<<< HEAD
        this.tool.setSpokeRatio(this.props.spokeRatio);
=======
        this.tool.setPointCount(this.props.pointCount);
>>>>>>> origin/dx
        this.tool.setColorState(this.props.colorState);
        this.tool.activate();
    }
    validateColorState() { // TODO move to shared class
        // Make sure that at least one of fill/stroke is set, and that MIXED is not one of the colors.
        // If fill and stroke color are both missing, set fill to default and stroke to transparent.
        // If exactly one of fill or stroke color is set, set the other one to transparent.
        const { strokeWidth } = this.props.colorState;
        const fillColor1 = this.props.colorState.fillColor.primary;
        let fillColor2 = this.props.colorState.fillColor.secondary;
        let fillGradient = this.props.colorState.fillColor.gradientType;
        const strokeColor1 = this.props.colorState.strokeColor.primary;
        let strokeColor2 = this.props.colorState.strokeColor.secondary;
        let strokeGradient = this.props.colorState.strokeColor.gradientType;

        if (fillColor2 === MIXED) {
            this.props.clearFillGradient();
            fillColor2 = null;
            fillGradient = GradientTypes.SOLID;
        }
        if (strokeColor2 === MIXED) {
            this.props.clearStrokeGradient();
            strokeColor2 = null;
            strokeGradient = GradientTypes.SOLID;
        }

        const fillColorMissing = fillColor1 === MIXED ||
            (fillGradient === GradientTypes.SOLID && fillColor1 === null) ||
            (fillGradient !== GradientTypes.SOLID && fillColor1 === null && fillColor2 === null);
        const strokeColorMissing = strokeColor1 === MIXED ||
            strokeWidth === null ||
            strokeWidth === 0 ||
            (strokeGradient === GradientTypes.SOLID && strokeColor1 === null) ||
            (strokeGradient !== GradientTypes.SOLID && strokeColor1 === null && strokeColor2 === null);

        if (fillColorMissing && strokeColorMissing) {
            this.props.onChangeFillColor(DEFAULT_COLOR);
            this.props.clearFillGradient();
            this.props.onChangeStrokeColor(null);
            this.props.clearStrokeGradient();
        } else if (fillColorMissing && !strokeColorMissing) {
            this.props.onChangeFillColor(null);
            this.props.clearFillGradient();
        } else if (!fillColorMissing && strokeColorMissing) {
            this.props.onChangeStrokeColor(null);
            this.props.clearStrokeGradient();
        }
    }
    deactivateTool() {
        this.tool.deactivateTool();
        this.tool.remove();
        this.tool = null;
    }
    render() {
        return (
            <TriangleModeComponent
                isSelected={this.props.isTriangleModeActive}
                onMouseDown={this.props.handleMouseDown}
            />
        );
    }
}

TriangleMode.propTypes = {
    clearFillGradient: PropTypes.func.isRequired,
    clearStrokeGradient: PropTypes.func.isRequired,
    clearSelectedItems: PropTypes.func.isRequired,
    colorState: PropTypes.shape({
        fillColor: ColorStyleProptype,
        strokeColor: ColorStyleProptype,
        strokeWidth: PropTypes.number
    }).isRequired,
    handleMouseDown: PropTypes.func.isRequired,
    isTriangleModeActive: PropTypes.bool.isRequired,
    onChangeFillColor: PropTypes.func.isRequired,
    onChangeStrokeColor: PropTypes.func.isRequired,
    onUpdateImage: PropTypes.func.isRequired,
    selectedItems: PropTypes.arrayOf(PropTypes.instanceOf(paper.Item)),
    setCursor: PropTypes.func.isRequired,
    setSelectedItems: PropTypes.func.isRequired,
    sideCount: PropTypes.number.isRequired,
<<<<<<< HEAD
    spokeRatio: PropTypes.number.isRequired,
    onSetSideCount: PropTypes.func.isRequired,
    onSetSpokeRatio: PropTypes.func.isRequired,
=======
    pointCount: PropTypes.number.isRequired,
    onSetSideCount: PropTypes.func.isRequired,
    onSetPointCount: PropTypes.func.isRequired,
>>>>>>> origin/dx
};

const mapStateToProps = state => ({
    colorState: state.scratchPaint.color,
    isTriangleModeActive: state.scratchPaint.mode === Modes.TRIANGLE,
    selectedItems: state.scratchPaint.selectedItems,
<<<<<<< HEAD
    sideCount: state.scratchPaint.triangleMode.sideCount,
    spokeRatio: state.scratchPaint.triangleMode.spokeRatio,
=======
    sideCount: state.scratchPaint.triangleMode.trianglePolyCount,
    pointCount: state.scratchPaint.triangleMode.trianglePointCount,
>>>>>>> origin/dx
});
const mapDispatchToProps = dispatch => ({
    clearSelectedItems: () => {
        dispatch(clearSelectedItems());
    },
    clearFillGradient: () => {
        dispatch(clearFillGradient());
    },
    clearStrokeGradient: () => {
        dispatch(clearStrokeGradient());
    },
    setSelectedItems: () => {
        dispatch(setSelectedItems(getSelectedLeafItems(), false /* bitmapMode */));
    },
    setCursor: cursorString => {
        dispatch(setCursor(cursorString));
    },
    handleMouseDown: () => {
        dispatch(changeMode(Modes.TRIANGLE));
    },
    onChangeFillColor: fillColor => {
        dispatch(changeFillColor(fillColor));
    },
    onChangeStrokeColor: strokeColor => {
        dispatch(changeStrokeColor(strokeColor));
    },
    onSetSideCount: sideCount => {
<<<<<<< HEAD
        dispatch(changeSideCount(sideCount));
    },
    onSetSpokeRatio: spokeRatio => {
        dispatch(changeSpokeRatio(spokeRatio));
=======
        dispatch(changeTrianglePolyCount(sideCount));
    },
    onSetPointCount: pointCount => {
        dispatch(changeTrianglePointCount(pointCount));
>>>>>>> origin/dx
    }
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(TriangleMode);
