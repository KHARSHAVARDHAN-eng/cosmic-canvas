import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Star, Line, Circle } from 'react-konva';
import './App.css';

const CosmicCanvas = () => {
  const [stars, setStars] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedStar, setSelectedStar] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [currentTool, setCurrentTool] = useState('star');
  const [showGrid, setShowGrid] = useState(false);
  const stageRef = useRef();

  useEffect(() => {
    // Add some initial background stars
    const backgroundStars = [];
    for (let i = 0; i < 50; i++) {
      backgroundStars.push({
        id: `bg-${i}`,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        isBackground: true
      });
    }
    setStars(backgroundStars);
  }, []);

  const handleStageClick = (e) => {
    if (currentTool === 'star' && !isDragging) {
      const pos = e.target.getStage().getPointerPosition();
      const newStar = {
        id: `star-${Date.now()}`,
        x: pos.x,
        y: pos.y,
        radius: 8,
        fill: '#ffffff',
        shadowColor: '#ffffff',
        shadowBlur: 20,
        isBackground: false
      };
      setStars([...stars, newStar]);
    }
  };

  const handleStarClick = (star, e) => {
    e.cancelBubble = true;
    
    if (currentTool === 'connect') {
      if (selectedStar === null) {
        setSelectedStar(star);
      } else if (selectedStar.id !== star.id) {
        const newConnection = {
          id: `conn-${Date.now()}`,
          from: selectedStar,
          to: star
        };
        setConnections([...connections, newConnection]);
        setSelectedStar(null);
      }
    } else if (currentTool === 'delete') {
      setStars(stars.filter(s => s.id !== star.id));
      setConnections(connections.filter(c => c.from.id !== star.id && c.to.id !== star.id));
    }
  };

  const clearCanvas = () => {
    setStars(stars.filter(s => s.isBackground));
    setConnections([]);
    setSelectedStar(null);
  };

  const saveArtwork = () => {
    const dataURL = stageRef.current.toDataURL();
    const link = document.createElement('a');
    link.download = 'cosmic-artwork.png';
    link.href = dataURL;
    link.click();
  };

  return (
    <div className="app">
      <div className="toolbar">
        <h1>✨ Cosmic Canvas</h1>
        <div className="tools">
          <button 
            className={currentTool === 'star' ? 'active' : ''}
            onClick={() => setCurrentTool('star')}
          >
            ⭐ Add Stars
          </button>
          <button 
            className={currentTool === 'connect' ? 'active' : ''}
            onClick={() => setCurrentTool('connect')}
          >
            🔗 Connect Stars
          </button>
          <button 
            className={currentTool === 'delete' ? 'active' : ''}
            onClick={() => setCurrentTool('delete')}
          >
            🗑️ Delete
          </button>
          <button onClick={() => setShowGrid(!showGrid)}>
            {showGrid ? '🌌' : '📐'} Grid
          </button>
          <button onClick={clearCanvas}>🔄 Clear</button>
          <button onClick={saveArtwork}>💾 Save</button>
        </div>
      </div>

      <Stage
        width={window.innerWidth}
        height={window.innerHeight - 80}
        onClick={handleStageClick}
        ref={stageRef}
      >
        <Layer>
          {/* Grid */}
          {showGrid && (
            <>
              {Array.from({ length: Math.floor(window.innerWidth / 50) }).map((_, i) => (
                <Line
                  key={`v-grid-${i}`}
                  points={[i * 50, 0, i * 50, window.innerHeight]}
                  stroke="#333"
                  strokeWidth={0.5}
                  opacity={0.3}
                />
              ))}
              {Array.from({ length: Math.floor(window.innerHeight / 50) }).map((_, i) => (
                <Line
                  key={`h-grid-${i}`}
                  points={[0, i * 50, window.innerWidth, i * 50]}
                  stroke="#333"
                  strokeWidth={0.5}
                  opacity={0.3}
                />
              ))}
            </>
          )}

          {/* Connections */}
          {connections.map(conn => (
            <Line
              key={conn.id}
              points={[conn.from.x, conn.from.y, conn.to.x, conn.to.y]}
              stroke="#4a9eff"
              strokeWidth={2}
              opacity={0.8}
              lineCap="round"
              shadowColor="#4a9eff"
              shadowBlur={10}
            />
          ))}

          {/* Stars */}
          {stars.map(star => (
            <Star
              key={star.id}
              x={star.x}
              y={star.y}
              numPoints={star.isBackground ? 4 : 5}
              innerRadius={star.radius * 0.4}
              outerRadius={star.radius}
              fill={star.fill || '#ffffff'}
              opacity={star.opacity || 1}
              shadowColor={star.shadowColor || '#ffffff'}
              shadowBlur={star.shadowBlur || 0}
              draggable={!star.isBackground}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={() => setIsDragging(false)}
              onClick={(e) => handleStarClick(star, e)}
              stroke={selectedStar?.id === star.id ? '#4a9eff' : 'transparent'}
              strokeWidth={selectedStar?.id === star.id ? 3 : 0}
            />
          ))}
        </Layer>
      </Stage>

      <div className="info">
        <p>Current Tool: <strong>{currentTool}</strong></p>
        <p>Stars: {stars.filter(s => !s.isBackground).length} | Connections: {connections.length}</p>
      </div>
    </div>
  );
};

export default CosmicCanvas;
