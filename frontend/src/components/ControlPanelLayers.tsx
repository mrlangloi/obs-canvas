const ControlPanelLayers = () => {
    return (
        <div className="control-panel-layers">
            <div className="layer-row">
                <span>Layers</span>
                <div className="layer-controls">
                    <button className="layer-button">Add</button>
                    <button className="layer-button">Remove</button>
                </div>
            </div>
            <div className="layer-list">
                {/* all Cards will be mapped here */}
            </div>
        </div>
    )
}

export default ControlPanelLayers