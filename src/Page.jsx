import React, { useState, useEffect } from 'react';
import { Power, RotateCcw, RotateCw, Droplets, Settings, Zap, AlertTriangle, Square, X, Plus, Minus, Play, Pause, StopCircle, Map, Sliders, Eye, Bell, ChevronDown, ChevronUp, Layers, Lock, PieChart, RefreshCw, Signal, Palette, Sparkles } from 'lucide-react';

const IrrigationRemote = () => {
  const [systemState, setSystemState] = useState('stopped'); // stopped, running, paused
  const [currentView, setCurrentView] = useState('control'); // control, map
  const [selectedZone, setSelectedZone] = useState(null);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [reverseSpeed, setReverseSpeed] = useState(95);
  const [forwardSpeed, setForwardSpeed] = useState(15);
  const [draggedZone, setDraggedZone] = useState(null);
  const [nudgeAngle, setNudgeAngle] = useState(0);
  const [isNudging, setIsNudging] = useState(false);
  const [waterUnit, setWaterUnit] = useState('in'); // in, cm, mm, ft
  const [isReversing, setIsReversing] = useState(false);
  const [isForwarding, setIsForwarding] = useState(false);
  const [currentDirection, setCurrentDirection] = useState('forward'); // 'forward' or 'reverse'
  const [selectedProgram, setSelectedProgram] = useState('corn-summer');
  const [selectedCycle, setSelectedCycle] = useState(1);
  const [expandedSection, setExpandedSection] = useState(null); // 'water', 'nudge', 'zones'
  const [mapHeight, setMapHeight] = useState(300); // Default map height in control view
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const [asAppliedMode, setAsAppliedMode] = useState(false);
  const [selectedTimeline, setSelectedTimeline] = useState('current');
  const [showTimelineDropdown, setShowTimelineDropdown] = useState(false);
  
  const timelineOptions = [
    { id: 'current', label: 'Current', duration: '2.5h', color: '#3b82f6' },
    { id: 'today', label: 'Today', duration: '8h', color: '#22c55e' },
    { id: 'yesterday', label: 'Yesterday', duration: '12h', color: '#f59e0b' },
    { id: 'week', label: 'Week', duration: '5d', color: '#ef4444' },
    { id: 'month', label: 'Month', duration: '28d', color: '#8b5cf6' },
    { id: 'custom', label: 'Custom Range', duration: 'Pick', color: '#06b6d4' }
  ];
  
  const asAppliedStats = {
    current: { avgApplied: '0.8"', coverage: '45%', efficiency: '94%' },
    today: { avgApplied: '1.2"', coverage: '78%', efficiency: '91%' },
    yesterday: { avgApplied: '1.6"', coverage: '85%', efficiency: '89%' },
    week: { avgApplied: '8.4"', coverage: '92%', efficiency: '87%' },
    month: { avgApplied: '32.1"', coverage: '96%', efficiency: '85%' },
    custom: { avgApplied: '4.2"', coverage: '88%', efficiency: '90%' }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showTimelineDropdown && !event.target.closest('.timeline-dropdown')) {
        setShowTimelineDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTimelineDropdown]);

  // Animate machine movement when running OR when direction buttons are pressed
  useEffect(() => {
    let intervalId;
    
    if (systemState === 'running' || isReversing || isForwarding) {
      intervalId = setInterval(() => {
        setNudgeAngle(prevAngle => {
          let newAngle;
          if (isReversing) {
            // Move counter-clockwise when reversing
            newAngle = (prevAngle - 2) % 360;
            if (newAngle < 0) newAngle += 360;
          } else {
            // Move clockwise when running normally or forwarding
            newAngle = (prevAngle + 2) % 360;
          }
          return newAngle;
        });
      }, 100); // Update every 100ms for smooth movement
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [systemState, isReversing, isForwarding]);
  
  const programs = [
    { id: 'corn-summer', name: 'Corn - Summer' },
    { id: 'corn-spring', name: 'Corn - Spring' },
    { id: 'soybeans', name: 'Soybeans' },
    { id: 'wheat', name: 'Wheat' },
    { id: 'custom-1', name: 'Custom Program 1' },
    { id: 'custom-2', name: 'Custom Program 2' }
  ];
  
  const cycles = [
    { id: 1, name: 'Cycle 1 - Initial' },
    { id: 2, name: 'Cycle 2 - Growth' },
    { id: 3, name: 'Cycle 3 - Mature' },
    { id: 4, name: 'Cycle 4 - Harvest Prep' }
  ];
  
  const [zones, setZones] = useState([
    { 
      id: 'endgun', 
      name: 'End Gun', 
      count: 2, 
      sections: [{ start: 45, end: 180 }, { start: 250, end: 320 }], 
      color: '#ef4444', 
      active: true,
      radius: 85
    },
    { 
      id: 'auxiliary', 
      name: 'Auxiliary', 
      count: 1, 
      sections: [{ start: 60, end: 150 }],
      color: '#22c55e', 
      active: true,
      radius: 75
    },
    { 
      id: 'park', 
      name: 'Park', 
      count: 2, 
      parkAngles: [200, 285], 
      color: '#f59e0b', 
      active: false,
      radius: 65
    },
    { 
      id: 'barrier', 
      name: 'Barrier', 
      count: 0, 
      sections: [], 
      color: '#3b82f6', 
      active: false,
      radius: 55
    },
    { 
      id: 'pump', 
      name: 'Pump', 
      count: 1, 
      sections: [], 
      color: '#8b5cf6', 
      active: true,
      radius: 45
    },
    { 
      id: 'chem', 
      name: 'Chemical', 
      count: 1, 
      sections: [], 
      color: '#06b6d4', 
      active: true,
      radius: 35
    }
  ]);

  const openZoneConfig = (zone) => {
    setSelectedZone(zone);
  };

  const closeZoneConfig = () => {
    setSelectedZone(null);
  };

  const updateZoneSections = (zoneId, newSections) => {
    setZones(zones.map(zone => 
      zone.id === zoneId ? { ...zone, sections: newSections } : zone
    ));
  };

  const addZoneSection = (zoneId) => {
    const zone = zones.find(z => z.id === zoneId);
    const newSection = { start: 0, end: 45 };
    const newSections = [...(zone.sections || []), newSection];
    updateZoneSections(zoneId, newSections);
    
    // Update selectedZone if it's currently open
    if (selectedZone && selectedZone.id === zoneId) {
      setSelectedZone({ ...selectedZone, sections: newSections });
    }
  };

  const removeZoneSection = (zoneId, sectionIndex) => {
    const zone = zones.find(z => z.id === zoneId);
    const newSections = (zone.sections || []).filter((_, index) => index !== sectionIndex);
    updateZoneSections(zoneId, newSections);
    
    // Update selectedZone if it's currently open
    if (selectedZone && selectedZone.id === zoneId) {
      setSelectedZone({ ...selectedZone, sections: newSections });
    }
  };

  const updateSectionAngle = (zoneId, sectionIndex, field, value) => {
    const zone = zones.find(z => z.id === zoneId);
    const newSections = (zone.sections || []).map((section, index) => 
      index === sectionIndex ? { ...section, [field]: parseInt(value) } : section
    );
    updateZoneSections(zoneId, newSections);
    
    // Update selectedZone if it's currently open
    if (selectedZone && selectedZone.id === zoneId) {
      setSelectedZone({ ...selectedZone, sections: newSections });
    }
  };

  const addParkPosition = (zoneId, angle = 0) => {
    setZones(zones.map(zone => {
      if (zone.id === zoneId) {
        const newParkAngles = [...(zone.parkAngles || []), angle];
        const updatedZone = { ...zone, parkAngles: newParkAngles, count: newParkAngles.length };
        // Update selectedZone if it's currently open
        if (selectedZone && selectedZone.id === zoneId) {
          setSelectedZone(updatedZone);
        }
        return updatedZone;
      }
      return zone;
    }));
  };

  const removeParkPosition = (zoneId, angleIndex) => {
    setZones(zones.map(zone => {
      if (zone.id === zoneId) {
        const newParkAngles = zone.parkAngles.filter((_, index) => index !== angleIndex);
        const updatedZone = { ...zone, parkAngles: newParkAngles, count: newParkAngles.length };
        // Update selectedZone if it's currently open
        if (selectedZone && selectedZone.id === zoneId) {
          setSelectedZone(updatedZone);
        }
        return updatedZone;
      }
      return zone;
    }));
  };

  const updateParkAngle = (zoneId, angleIndex, newAngle) => {
    setZones(zones.map(zone => {
      if (zone.id === zoneId) {
        const newParkAngles = zone.parkAngles.map((angle, index) => 
          index === angleIndex ? parseInt(newAngle) : angle
        );
        const updatedZone = { ...zone, parkAngles: newParkAngles };
        // Update selectedZone if it's currently open
        if (selectedZone && selectedZone.id === zoneId) {
          setSelectedZone(updatedZone);
        }
        return updatedZone;
      }
      return zone;
    }));
  };

  const toggleZoneActive = (zoneId) => {
    setZones(zones.map(zone => {
      if (zone.id === zoneId) {
        const updatedZone = { ...zone, active: !zone.active };
        // Update selectedZone if it's currently open
        if (selectedZone && selectedZone.id === zoneId) {
          setSelectedZone(updatedZone);
        }
        return updatedZone;
      }
      return zone;
    }));
  };

  const adjustWaterInches = (direction, amount) => {
    if (direction === 'reverse') {
      setReverseSpeed(Math.max(0, Math.min(200, reverseSpeed + amount)));
    } else {
      setForwardSpeed(Math.max(0, Math.min(200, forwardSpeed + amount)));
    }
  };

  const handleSystemControl = (action) => {
    switch (action) {
      case 'start':
        setSystemState('running');
        break;
      case 'pause':
        setSystemState('paused');
        break;
      case 'resume':
        setSystemState('running');
        break;
      case 'stop':
      case 'estop':
        setSystemState('stopped');
        break;
    }
  };

  const handleCircleClick = (event, clickedAngle) => {
    if (currentView !== 'map' || asAppliedMode) return; // Don't allow zone clicks in as applied mode
    event.stopPropagation();
    
    // Find the closest zone that contains this angle
    const zonesAtAngle = zones.filter(zone => {
      if (!zone.active) return false;
      
      // Check sections-based zones
      if (zone.sections && zone.sections.length > 0) {
        return zone.sections.some(section => {
          const normalizedAngle = ((clickedAngle % 360) + 360) % 360;
          const normalizedStart = ((section.start % 360) + 360) % 360;
          const normalizedEnd = ((section.end % 360) + 360) % 360;
          
          if (normalizedStart <= normalizedEnd) {
            return normalizedAngle >= normalizedStart && normalizedAngle <= normalizedEnd;
          } else {
            return normalizedAngle >= normalizedStart || normalizedAngle <= normalizedEnd;
          }
        });
      }
      
      // Check park-based zones
      if (zone.parkAngles && zone.parkAngles.length > 0) {
        return zone.parkAngles.some(parkAngle => {
          // Allow clicking within 15 degrees of a park position
          const diff = Math.abs(((clickedAngle - parkAngle + 180) % 360) - 180);
          return diff <= 15;
        });
      }
      
      return false;
    });
    
    if (zonesAtAngle.length > 0) {
      // Open the first zone found (since they don't overlap visually anymore)
      openZoneConfig(zonesAtAngle[0]);
    }
  };

  const handleMapNudgeDrag = (event) => {
    if (currentView !== 'map') return;
    
    event.preventDefault(); // Prevent default touch behavior
    
    const svg = event.currentTarget.closest('svg');
    const rect = svg.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const handleMove = (moveEvent) => {
      moveEvent.preventDefault(); // Prevent scrolling on touch
      const clientX = moveEvent.clientX || (moveEvent.touches && moveEvent.touches[0].clientX);
      const clientY = moveEvent.clientY || (moveEvent.touches && moveEvent.touches[0].clientY);
      
      const angle = Math.atan2(clientY - centerY, clientX - centerX) * 180 / Math.PI + 90;
      const normalizedAngle = ((angle % 360) + 360) % 360;
      handleNudge(Math.round(normalizedAngle));
    };
    
    const handleEnd = () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };
    
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
  };

  const getControlButtons = () => {
    switch (systemState) {
      case 'stopped':
        return [
          { label: 'Start', action: 'start', color: 'bg-green-600 hover:bg-green-700', icon: Play },
          { label: 'Start Macro', action: 'macro', color: 'bg-blue-600 hover:bg-blue-700', icon: Settings }
        ];
      case 'running':
        return [
          { label: 'Pause', action: 'pause', color: 'bg-yellow-600 hover:bg-yellow-700', icon: Pause },
          { label: 'Force Stop', action: 'stop', color: 'bg-orange-600 hover:bg-orange-700', icon: StopCircle },
          { label: 'E-Stop', action: 'estop', color: 'bg-red-600 hover:bg-red-700', icon: AlertTriangle }
        ];
      case 'paused':
        return [
          { label: 'Resume', action: 'resume', color: 'bg-green-600 hover:bg-green-700', icon: Play },
          { label: 'Force Stop', action: 'stop', color: 'bg-orange-600 hover:bg-orange-700', icon: StopCircle },
          { label: 'E-Stop', action: 'estop', color: 'bg-red-600 hover:bg-red-700', icon: AlertTriangle }
        ];
      default:
        return [];
    }
  };

  const handleNudge = (angle) => {
    setNudgeAngle(angle);
    setIsNudging(true);
    // Simulate nudging effect
    setTimeout(() => setIsNudging(false), 1000);
  };

  const handleDirectionClick = (direction) => {
    if (direction === 'reverse') {
      // Toggle reverse - if already reversing, stop it; otherwise start it
      if (isReversing) {
        setIsReversing(false);
      } else {
        setIsForwarding(false); // Stop forward if running
        setIsReversing(true);
        setCurrentDirection('reverse');
      }
    } else {
      // Toggle forward - if already forwarding, stop it; otherwise start it
      if (isForwarding) {
        setIsForwarding(false);
      } else {
        setIsReversing(false); // Stop reverse if running
        setIsForwarding(true);
        setCurrentDirection('forward');
      }
    }
  };

  const getUnitLabel = () => {
    switch (waterUnit) {
      case 'in': return 'inches';
      case 'cm': return 'cm';
      case 'mm': return 'mm';
      case 'ft': return 'feet';
      default: return 'inches';
    }
  };

  const convertValue = (value, fromUnit, toUnit) => {
    // Convert to inches first, then to target unit
    let inches = value;
    if (fromUnit === 'cm') inches = value / 2.54;
    if (fromUnit === 'mm') inches = value / 25.4;
    if (fromUnit === 'ft') inches = value * 12;
    
    if (toUnit === 'in') return Math.round(inches * 10) / 10;
    if (toUnit === 'cm') return Math.round(inches * 2.54 * 10) / 10;
    if (toUnit === 'mm') return Math.round(inches * 25.4);
    if (toUnit === 'ft') return Math.round(inches / 12 * 100) / 100;
    return inches;
  };

  const handleMapDrag = (event) => {
    if (currentView !== 'control') return;
    
    event.preventDefault();
    const startY = event.clientY || (event.touches && event.touches[0].clientY);
    const startHeight = mapHeight;
    
    const handleMove = (moveEvent) => {
      const clientY = moveEvent.clientY || (moveEvent.touches && moveEvent.touches[0].clientY);
      const deltaY = clientY - startY;
      const newHeight = Math.max(200, Math.min(800, startHeight + deltaY));
      setMapHeight(newHeight);
    };
    
    const handleEnd = () => {
      setIsDraggingMap(false);
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };
    
    setIsDraggingMap(true);
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const getWaterApplicationGradient = (timelineId) => {
    // Generate water application data based on selected timeline and active zones
    const baseIntensity = {
      'current': 0.3,
      'today': 0.5,
      'yesterday': 0.7,
      'week': 0.8,
      'month': 0.9,
      'custom': 0.6
    };
    
    const intensity = baseIntensity[timelineId] || 0.5;
    
    // Create water application pattern based on active zones and circular machine movement
    const waterPattern = [];
    
    // Generate 360 data points for each degree
    for (let angle = 0; angle < 360; angle++) {
      let waterAmount = 0;
      
      // Check if this angle is covered by any active zone
      const activeZonesAtAngle = zones.filter(zone => {
        if (!zone.active) return false;
        
        if (zone.sections && zone.sections.length > 0) {
          return zone.sections.some(section => {
            if (section.start <= section.end) {
              return angle >= section.start && angle <= section.end;
            } else {
              return angle >= section.start || angle <= section.end;
            }
          });
        }
        return false;
      });
      
      if (activeZonesAtAngle.length > 0) {
        // Base water amount for active zones
        waterAmount = intensity * 0.8;
        
        // Add variations for different radii (simulate nozzle coverage)
        const radiusVariation = Math.sin((angle * 2 * Math.PI) / 180) * 0.2;
        const patternVariation = Math.cos((angle * 4 * Math.PI) / 180) * 0.15;
        
        waterAmount += radiusVariation + patternVariation;
      } else {
        // Minimal water outside active zones
        waterAmount = intensity * 0.1;
      }
      
      waterPattern.push({
        angle,
        intensity: Math.max(0.05, Math.min(1, waterAmount))
      });
    }
    
    return waterPattern;
  };

  const renderWaterApplicationOverlay = () => {
    if (!asAppliedMode) return null;
    
    const waterPattern = getWaterApplicationGradient(selectedTimeline);
    const patternId = `waterPattern-${selectedTimeline}`;
    
    return (
      <g>
        <defs>
          {/* Create multiple radial sections for water pattern */}
          {Array.from({ length: 6 }, (_, ringIndex) => {
            const radius = 25 + (ringIndex * 10); // Rings from 25 to 75 radius
            return (
              <radialGradient key={ringIndex} id={`waterRing-${ringIndex}-${selectedTimeline}`} cx="50%" cy="50%" r="45%">
                {waterPattern.map((point, index) => {
                  if (index % 10 === 0) { // Every 10 degrees for performance
                    const opacity = point.intensity * 0.6 * (ringIndex + 1) / 6; // Stronger towards outer rings
                    return (
                      <stop
                        key={index}
                        offset={`${(index / 360) * 100}%`}
                        stopColor="#3b82f6"
                        stopOpacity={opacity}
                      />
                    );
                  }
                  return null;
                }).filter(Boolean)}
              </radialGradient>
            );
          })}
        </defs>
        
        {/* Render water application as sectored circles following machine path */}
        {waterPattern.map((point, index) => {
          if (index % 5 !== 0) return null; // Every 5 degrees for performance
          
          const angle = point.angle - 90; // Adjust for SVG coordinate system
          const nextAngle = (point.angle + 5) - 90;
          
          // Create arc segments for each radius ring
          return Array.from({ length: 6 }, (_, ringIndex) => {
            const innerRadius = 25 + (ringIndex * 10);
            const outerRadius = innerRadius + 10;
            const opacity = point.intensity * 0.4 * (ringIndex + 1) / 6;
            
            if (opacity < 0.05) return null;
            
            const x1Inner = 100 + innerRadius * Math.cos((angle * Math.PI) / 180);
            const y1Inner = 100 + innerRadius * Math.sin((angle * Math.PI) / 180);
            const x2Inner = 100 + innerRadius * Math.cos((nextAngle * Math.PI) / 180);
            const y2Inner = 100 + innerRadius * Math.sin((nextAngle * Math.PI) / 180);
            
            const x1Outer = 100 + outerRadius * Math.cos((angle * Math.PI) / 180);
            const y1Outer = 100 + outerRadius * Math.sin((angle * Math.PI) / 180);
            const x2Outer = 100 + outerRadius * Math.cos((nextAngle * Math.PI) / 180);
            const y2Outer = 100 + outerRadius * Math.sin((nextAngle * Math.PI) / 180);
            
            return (
              <path
                key={`${index}-${ringIndex}`}
                d={`M ${x1Inner} ${y1Inner} L ${x1Outer} ${y1Outer} A ${outerRadius} ${outerRadius} 0 0 1 ${x2Outer} ${y2Outer} L ${x2Inner} ${y2Inner} A ${innerRadius} ${innerRadius} 0 0 0 ${x1Inner} ${y1Inner} Z`}
                fill="#3b82f6"
                opacity={opacity}
                className="pointer-events-none"
              />
            );
          });
        }).flat().filter(Boolean)}
      </g>
    );
  };

  const handleMapHover = (event) => {
    if (!asAppliedMode || currentView !== 'map') return;
    
    const svg = event.currentTarget.closest('svg');
    const rect = svg.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const clientX = event.clientX - rect.left;
    const clientY = event.clientY - rect.top;
    
    // Calculate distance from center
    const distance = Math.sqrt(Math.pow(clientX - centerX, 2) + Math.pow(clientY - centerY, 2));
    const maxRadius = Math.min(centerX, centerY) * 0.9; // 90% of available space
    
    if (distance <= maxRadius) {
      // Calculate angle
      const angle = Math.atan2(clientY - centerY, clientX - centerX) * 180 / Math.PI + 90;
      const normalizedAngle = ((angle % 360) + 360) % 360;
      
      const waterData = getWaterIntensityAtAngle(normalizedAngle);
      setHoveredWaterAmount(waterData.waterInches);
      setHoveredPosition({ x: clientX, y: clientY });
    } else {
      setHoveredWaterAmount(null);
    }
  };

  const handleMapLeave = () => {
    setHoveredWaterAmount(null);
  };

  const renderNudgeControl = () => (
    <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">Nudge Control</h3>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Direction</span>
          <span className="text-lg font-bold text-blue-600">{nudgeAngle}°</span>
        </div>
        
        {/* Linear Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="360"
            value={nudgeAngle}
            onChange={(e) => handleNudge(parseInt(e.target.value))}
            className="w-full h-3 bg-gray-200 rounded-lg appearance-none slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${nudgeAngle/360*100}%, #e5e7eb ${nudgeAngle/360*100}%, #e5e7eb 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0°</span>
            <span>90°</span>
            <span>180°</span>
            <span>270°</span>
            <span>360°</span>
          </div>
        </div>
        
        {/* Quick Direction Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { angle: 0, label: 'N' },
            { angle: 90, label: 'E' },
            { angle: 180, label: 'S' },
            { angle: 270, label: 'W' }
          ].map((direction) => (
            <button
              key={direction.angle}
              onClick={() => handleNudge(direction.angle)}
              className={`py-2 px-4 rounded-lg font-medium transition-colors ${
                Math.abs(nudgeAngle - direction.angle) < 5 || (direction.angle === 0 && nudgeAngle > 355)
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {direction.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCircle = (isMapView = false) => (
    <div className="flex justify-center relative z-10">
      <div className={`relative ${isMapView ? 'w-96 h-96' : 'w-64 h-64'}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Background circle */}
          <circle cx="100" cy="100" r="90" fill="white" stroke="#e5e7eb" strokeWidth="4"/>
          
          {/* Reference rings for zone positioning */}
          <circle cx="100" cy="100" r="35" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          <circle cx="100" cy="100" r="45" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          <circle cx="100" cy="100" r="55" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          <circle cx="100" cy="100" r="65" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          <circle cx="100" cy="100" r="75" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          <circle cx="100" cy="100" r="85" fill="none" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="2,2" opacity="0.5"/>
          
          {/* Water application overlay - only in map view with as applied mode */}
          {isMapView && renderWaterApplicationOverlay()}
          
          {/* Zone rings - hidden when as applied mode is active */}
          {!asAppliedMode && zones.filter(zone => zone.sections && zone.sections.length > 0).map((zone) => (
            zone.sections.map((section, sectionIndex) => {
              const startAngle = section.start - 90; // Adjust for top start
              const endAngle = section.end - 90;
              const largeArcFlag = (section.end - section.start) > 180 ? 1 : 0;
              
              const x1 = 100 + zone.radius * Math.cos((startAngle * Math.PI) / 180);
              const y1 = 100 + zone.radius * Math.sin((startAngle * Math.PI) / 180);
              const x2 = 100 + zone.radius * Math.cos((endAngle * Math.PI) / 180);
              const y2 = 100 + zone.radius * Math.sin((endAngle * Math.PI) / 180);
              
              return zone.active && (
                <path
                  key={`${zone.id}-${sectionIndex}`}
                  d={`M ${x1} ${y1} A ${zone.radius} ${zone.radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
                  fill="none"
                  stroke={zone.color}
                  strokeWidth="6"
                  opacity="0.8"
                  className="cursor-pointer hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    const middleAngle = section.start + (section.end - section.start) / 2;
                    handleCircleClick(e, middleAngle);
                  }}
                />
              );
            })
          ))}
          
          {/* Park positions - hidden when as applied mode is active */}
          {!asAppliedMode && zones.filter(zone => zone.parkAngles && zone.parkAngles.length > 0).map((zone) => (
            zone.parkAngles.map((angle, angleIndex) => {
              const adjustedAngle = angle - 90; // Adjust for top start
              const x = 100 + zone.radius * Math.cos((adjustedAngle * Math.PI) / 180);
              const y = 100 + zone.radius * Math.sin((adjustedAngle * Math.PI) / 180);
              
              return zone.active && (
                <g key={`${zone.id}-park-${angleIndex}`}>
                  {/* Park marker background */}
                  <circle
                    cx={x}
                    cy={y}
                    r="12"
                    fill="white"
                    stroke={zone.color}
                    strokeWidth="3"
                    className="cursor-pointer hover:r-14 transition-all"
                    onClick={(e) => handleCircleClick(e, angle)}
                  />
                  {/* Park icon */}
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="12"
                    fontWeight="bold"
                    fill={zone.color}
                    className="pointer-events-none"
                  >
                    P
                  </text>
                </g>
              );
            })
          ))}
          
          {/* Machine position indicator arrow (rendered on top) */}
          <g>
            {/* Arrow shaft */}
            <line
              x1="100"
              y1="100"
              x2={100 + 65 * Math.cos((nudgeAngle - 90) * Math.PI / 180)}
              y2={100 + 65 * Math.sin((nudgeAngle - 90) * Math.PI / 180)}
              stroke={isNudging ? "#22c55e" : "#1f2937"}
              strokeWidth={isNudging ? "3" : "2"}
              className="transition-all duration-300"
            />
            
            {/* Arrowhead */}
            <polygon
              points={`
                ${100 + 75 * Math.cos((nudgeAngle - 90) * Math.PI / 180)},${100 + 75 * Math.sin((nudgeAngle - 90) * Math.PI / 180)}
                ${100 + 65 * Math.cos((nudgeAngle - 90 - 10) * Math.PI / 180)},${100 + 65 * Math.sin((nudgeAngle - 90 - 10) * Math.PI / 180)}
                ${100 + 65 * Math.cos((nudgeAngle - 90 + 10) * Math.PI / 180)},${100 + 65 * Math.sin((nudgeAngle - 90 + 10) * Math.PI / 180)}
              `}
              fill={isNudging ? "#22c55e" : "#1f2937"}
              stroke="white"
              strokeWidth="1"
              className={`transition-all duration-200 ${isMapView ? 'cursor-pointer' : 'cursor-default'}`}
              onMouseDown={isMapView ? handleMapNudgeDrag : undefined}
              onTouchStart={isMapView ? handleMapNudgeDrag : undefined}
            />
            
            {/* Angle display - only in map view */}
            {isMapView && (
              <>
                <circle
                  cx={100 + 85 * Math.cos((nudgeAngle - 90) * Math.PI / 180)}
                  cy={100 + 85 * Math.sin((nudgeAngle - 90) * Math.PI / 180)}
                  r="16"
                  fill="white"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  opacity="0.95"
                  className="pointer-events-none drop-shadow-sm"
                />
                <text
                  x={100 + 85 * Math.cos((nudgeAngle - 90) * Math.PI / 180)}
                  y={100 + 85 * Math.sin((nudgeAngle - 90) * Math.PI / 180)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="11"
                  fontWeight="bold"
                  fill="#374151"
                  className="pointer-events-none"
                >
                  {nudgeAngle}°
                </text>
              </>
            )}
          </g>
          
          {/* Center circle */}
          <circle cx="100" cy="100" r="25" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2"/>
          <circle cx="100" cy="100" r="8" fill={systemState === 'running' ? "#22c55e" : systemState === 'paused' ? "#f59e0b" : "#94a3b8"}/>
        </svg>
      </div>
    </div>
  );

  const renderMapView = () => (
    <div className="bg-gray-50 text-gray-900 min-h-screen font-sans">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <Droplets className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Irrigation Control</h1>
            </div>
            <div className="flex items-center space-x-3">
              <select 
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[180px]"
              >
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.name}
                  </option>
                ))}
              </select>
              <select 
                value={selectedCycle}
                onChange={(e) => setSelectedCycle(parseInt(e.target.value))}
                className="px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[160px]"
              >
                {cycles.map((cycle) => (
                  <option key={cycle.id} value={cycle.id}>
                    {cycle.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => {
                setCurrentView('control');
                setAsAppliedMode(false);
                setShowTimelineDropdown(false);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Sliders className="w-4 h-4" />
              <span>Control View</span>
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live</span>
            </div>
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">Irrigating</span>
            </div>
            <div className="flex items-center space-x-2">
              {currentDirection === 'forward' ? (
                <RotateCw className="w-4 h-4 text-gray-600" />
              ) : (
                <RotateCcw className="w-4 h-4 text-gray-600" />
              )}
              <span className="text-sm font-medium text-gray-700 capitalize">{currentDirection}</span>
            </div>
            <div className="text-sm">
              <span className="font-bold text-red-500">35 PSI</span>
            </div>
            <div className="text-sm">
              <span className="font-medium text-gray-700">1.95 inches</span>
            </div>
            <div className="text-sm">
              <span className="font-medium text-blue-600">
                {programs.find(p => p.id === selectedProgram)?.name} • Cycle {selectedCycle}
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Partly Sunny 82° • NW 10.2 MPH
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Map with Central Control Wheel */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border relative overflow-hidden flex items-center justify-center" style={{ height: 'calc(100vh - 240px)' }}>
          {/* Map Background */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 30%, #22c55e 2px, transparent 2px),
                radial-gradient(circle at 80% 20%, #22c55e 1px, transparent 1px),
                radial-gradient(circle at 40% 70%, #22c55e 1.5px, transparent 1.5px),
                radial-gradient(circle at 90% 80%, #22c55e 1px, transparent 1px),
                linear-gradient(90deg, #e5e7eb 1px, transparent 1px),
                linear-gradient(180deg, #e5e7eb 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px, 60px 60px, 50px 50px, 30px 30px, 20px 20px, 20px 20px'
            }}
          />

          {/* Map Overlay Buttons */}
          {/* Top Left - As Applied Dropdown */}
          <div className="absolute top-4 left-4">
            <div className="relative timeline-dropdown">
              <button
                onClick={() => {
                  if (!asAppliedMode) {
                    setAsAppliedMode(true);
                    setShowTimelineDropdown(true);
                  } else {
                    setShowTimelineDropdown(!showTimelineDropdown);
                  }
                }}
                className={`px-3 py-2 border border-gray-300 rounded-lg text-sm shadow-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center space-x-2 ${
                  asAppliedMode ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'
                }`}
              >
                <span>{asAppliedMode ? timelineOptions.find(t => t.id === selectedTimeline)?.label || 'As Applied' : 'As Applied'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showTimelineDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {/* Timeline Dropdown */}
              {showTimelineDropdown && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-30">
                  <div className="p-3 border-b border-gray-100">
                    <h3 className="font-medium text-gray-900">Timeline</h3>
                  </div>
                  <div className="p-2">
                    {timelineOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => {
                          setSelectedTimeline(option.id);
                          setAsAppliedMode(true);
                          setShowTimelineDropdown(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-gray-50 transition-colors ${
                          selectedTimeline === option.id && asAppliedMode ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: option.color }}
                          ></div>
                          <span className="font-medium">{option.label}</span>
                        </div>
                        <span className="text-sm text-gray-500">{option.duration}</span>
                      </button>
                    ))}
                  </div>
                  <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                    <div className="flex items-center space-x-2 text-xs text-gray-600">
                      <div className="w-3 h-3 rounded bg-gradient-to-r from-blue-200 to-blue-600"></div>
                      <span>Gradient shows water intensity</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Water Applied Legend - Only in As Applied mode */}
          {asAppliedMode && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-white rounded-lg shadow-md border px-3 py-2">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  <span className="text-sm font-medium text-gray-900">Water Applied</span>
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-gray-600">Low</span>
                  <div className="w-16 h-2 bg-gradient-to-r from-blue-200 to-blue-600 rounded"></div>
                  <span className="text-xs text-gray-600">High</span>
                </div>
              </div>
            </div>
          )}

          {/* Top Right - Layers */}
          <div className="absolute top-4 right-4">
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Layers className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Right Middle - 4 Icons */}
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex flex-col space-y-2">
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Lock className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <PieChart className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <RefreshCw className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Signal className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Bottom Left - AI Sparkle */}
          <div className="absolute bottom-4 left-4">
            <button className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full shadow-lg hover:from-purple-600 hover:to-blue-600 flex items-center justify-center transition-all duration-300 transform hover:scale-105">
              <Sparkles className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Bottom Statistics Bar - Only in As Applied mode */}
          {asAppliedMode && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-white rounded-lg shadow-lg border px-6 py-3">
                <div className="flex items-center space-x-8">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{asAppliedStats[selectedTimeline]?.avgApplied || '0"'}</div>
                    <div className="text-xs text-gray-600">Avg Applied</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{asAppliedStats[selectedTimeline]?.coverage || '0%'}</div>
                    <div className="text-xs text-gray-600">Coverage</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-green-600">{asAppliedStats[selectedTimeline]?.efficiency || '0%'}</div>
                    <div className="text-xs text-gray-600">Efficiency</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Right - Color Palette */}
          <div className="absolute bottom-4 right-4">
            <button className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Palette className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Exit As Applied Mode Button */}
          {asAppliedMode && (
            <div className="absolute top-4 right-4 mr-12">
              <button
                onClick={() => {
                  setAsAppliedMode(false);
                  setShowTimelineDropdown(false);
                }}
                className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          )}

          {renderCircle(true)}
        </div>
      </div>

      {/* Fixed Control Buttons at Bottom */}
      <div className="bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className={`grid ${getControlButtons().length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-3 max-w-md mx-auto`}>
          {getControlButtons().map((button, index) => {
            const IconComponent = button.icon;
            return (
              <button
                key={index}
                onClick={() => handleSystemControl(button.action)}
                className={`${button.color} py-4 rounded-2xl font-bold text-md transition-colors text-white flex items-center justify-center space-x-2`}
              >
                <IconComponent className="w-5 h-5" />
                <span>{button.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderControlView = () => (
    <div className="bg-gray-50 text-gray-900 min-h-screen font-sans">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <Droplets className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Irrigation Control</h1>
            </div>
            <div className="flex items-center space-x-3">
              <select 
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[180px]"
              >
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.name}
                  </option>
                ))}
              </select>
              <select 
                value={selectedCycle}
                onChange={(e) => setSelectedCycle(parseInt(e.target.value))}
                className="px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[160px]"
              >
                {cycles.map((cycle) => (
                  <option key={cycle.id} value={cycle.id}>
                    {cycle.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => setCurrentView('map')}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              <Map className="w-4 h-4" />
              <span>Map View</span>
            </button>
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">Irrigating</span>
            </div>
            <div className="flex items-center space-x-2">
              {currentDirection === 'forward' ? (
                <RotateCw className="w-4 h-4 text-gray-600" />
              ) : (
                <RotateCcw className="w-4 h-4 text-gray-600" />
              )}
              <span className="text-sm font-medium text-gray-700 capitalize">{currentDirection}</span>
            </div>
            <div className="text-sm">
              <span className="font-bold text-red-500">35 PSI</span>
            </div>
            <div className="text-sm">
              <span className="font-medium text-gray-700">1.95 inches</span>
            </div>
            <div className="text-sm">
              <span className="font-medium text-blue-600">
                {programs.find(p => p.id === selectedProgram)?.name} • Cycle {selectedCycle}
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Partly Sunny 82° • NW 10.2 MPH
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Map with Central Control Wheel */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border relative overflow-hidden" style={{ height: `${mapHeight}px` }}>
          {/* Map Background */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 30%, #22c55e 2px, transparent 2px),
                radial-gradient(circle at 80% 20%, #22c55e 1px, transparent 1px),
                radial-gradient(circle at 40% 70%, #22c55e 1.5px, transparent 1.5px),
                radial-gradient(circle at 90% 80%, #22c55e 1px, transparent 1px),
                linear-gradient(90deg, #e5e7eb 1px, transparent 1px),
                linear-gradient(180deg, #e5e7eb 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px, 60px 60px, 50px 50px, 30px 30px, 20px 20px, 20px 20px'
            }}
          />

          {/* Map Overlay Buttons */}
          {/* Top Left - Live Indicator (Control View) */}
          <div className="absolute top-3 left-3">
            <div className="bg-white rounded-md shadow-md border px-3 py-2 flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-900">Live</span>
            </div>
          </div>

          {/* Top Right - Layers */}
          <div className="absolute top-3 right-3">
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Layers className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Right Middle - 4 Icons */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex flex-col space-y-1">
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Lock className="w-4 h-4 text-gray-600" />
            </button>
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <PieChart className="w-4 h-4 text-gray-600" />
            </button>
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <RefreshCw className="w-4 h-4 text-gray-600" />
            </button>
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Signal className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Bottom Left - AI Sparkle */}
          <div className="absolute bottom-3 left-3">
            <button className="w-9 h-9 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full shadow-lg hover:from-purple-600 hover:to-blue-600 flex items-center justify-center transition-all duration-300 transform hover:scale-105">
              <Sparkles className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Bottom Right - Color Palette */}
          <div className="absolute bottom-3 right-3">
            <button className="w-8 h-8 bg-white border border-gray-300 rounded-md shadow-md hover:bg-gray-50 flex items-center justify-center transition-colors">
              <Palette className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          <div className="h-full flex items-center justify-center">
            {renderCircle(false)}
          </div>

          {/* Tiny Drag Handle */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
            <button
              onMouseDown={handleMapDrag}
              onTouchStart={handleMapDrag}
              className={`w-8 h-3 bg-gray-300 hover:bg-gray-400 rounded-t-md border border-gray-400 border-b-0 cursor-ns-resize flex items-center justify-center transition-colors ${
                isDraggingMap ? 'bg-blue-500' : ''
              }`}
              title="Drag to resize map"
            >
              <div className="flex flex-col space-y-px">
                <div className="w-3 h-px bg-gray-600"></div>
                <div className="w-3 h-px bg-gray-600"></div>
              </div>
            </button>
          </div>
        </div>

        {/* Control Buttons */}
        <div className={`grid ${getControlButtons().length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-3 mb-6`}>
          {getControlButtons().map((button, index) => {
            const IconComponent = button.icon;
            return (
              <button
                key={index}
                onClick={() => handleSystemControl(button.action)}
                className={`${button.color} py-4 rounded-2xl font-bold text-lg transition-colors text-white flex items-center justify-center space-x-2`}
              >
                <IconComponent className="w-5 h-5" />
                <span>{button.label}</span>
              </button>
            );
          })}
        </div>

        {/* Collapsible Control Sections */}
        
        {/* Water Control Section */}
        <div className="bg-white rounded-2xl mb-4 shadow-sm border overflow-hidden">
          <button
            onClick={() => toggleSection('water')}
            className="w-full px-6 py-4 text-left bg-white hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <RotateCw className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Water Control</h3>
            </div>
            {expandedSection === 'water' ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
          
          {expandedSection === 'water' && (
            <div className="px-6 pb-6 border-t border-gray-100">
              <div className="flex justify-between items-center mb-4 mt-4">
                <span className="text-sm text-gray-600">Unit</span>
                <select 
                  value={waterUnit}
                  onChange={(e) => setWaterUnit(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[120px]"
                >
                  <option value="in">Inches</option>
                  <option value="cm">Centimeters</option>
                  <option value="mm">Millimeters</option>
                  <option value="ft">Feet</option>
                </select>
              </div>
              
              <div className="flex items-center justify-center space-x-6">
                {/* Reverse Button */}
                <button 
                  onClick={() => handleDirectionClick('reverse')}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isReversing 
                      ? 'bg-blue-700 shadow-lg transform scale-110' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <RotateCcw className="w-8 h-8 text-white" />
                </button>
                
                {/* Reverse Water Amount */}
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Reverse</p>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => adjustWaterInches('reverse', -5)}
                      className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <div className="min-w-[4rem] text-center">
                      <p className="text-xl font-bold text-gray-900">{convertValue(reverseSpeed, 'in', waterUnit)}</p>
                      <p className="text-xs text-gray-500">{getUnitLabel()}</p>
                    </div>
                    <button 
                      onClick={() => adjustWaterInches('reverse', 5)}
                      className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>

                {/* Separator */}
                <div className="w-px h-16 bg-gray-300"></div>

                {/* Forward Water Amount */}
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Forward</p>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => adjustWaterInches('forward', -1)}
                      className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <div className="min-w-[4rem] text-center">
                      <p className="text-xl font-bold text-gray-900">{convertValue(forwardSpeed, 'in', waterUnit)}</p>
                      <p className="text-xs text-gray-500">{getUnitLabel()}</p>
                    </div>
                    <button 
                      onClick={() => adjustWaterInches('forward', 1)}
                      className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
                
                {/* Forward Button */}
                <button 
                  onClick={() => handleDirectionClick('forward')}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isForwarding 
                      ? 'bg-gray-700 shadow-lg transform scale-110' 
                      : 'bg-gray-500 hover:bg-gray-600'
                  }`}
                >
                  <RotateCw className="w-8 h-8 text-white" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Nudge Control Section */}
        <div className="bg-white rounded-2xl mb-4 shadow-sm border overflow-hidden">
          <button
            onClick={() => toggleSection('nudge')}
            className="w-full px-6 py-4 text-left bg-white hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <Settings className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Nudge Control</h3>
            </div>
            {expandedSection === 'nudge' ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
          
          {expandedSection === 'nudge' && (
            <div className="px-6 pb-6 border-t border-gray-100">
              <div className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Direction</span>
                  <span className="text-lg font-bold text-blue-600">{nudgeAngle}°</span>
                </div>
                
                {/* Linear Slider */}
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={nudgeAngle}
                    onChange={(e) => handleNudge(parseInt(e.target.value))}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none slider"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${nudgeAngle/360*100}%, #e5e7eb ${nudgeAngle/360*100}%, #e5e7eb 100%)`
                    }}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0°</span>
                    <span>90°</span>
                    <span>180°</span>
                    <span>270°</span>
                    <span>360°</span>
                  </div>
                </div>
                
                {/* Quick Direction Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { angle: 0, label: 'N' },
                    { angle: 90, label: 'E' },
                    { angle: 180, label: 'S' },
                    { angle: 270, label: 'W' }
                  ].map((direction) => (
                    <button
                      key={direction.angle}
                      onClick={() => handleNudge(direction.angle)}
                      className={`py-2 px-4 rounded-lg font-medium transition-colors ${
                        Math.abs(nudgeAngle - direction.angle) < 5 || (direction.angle === 0 && nudgeAngle > 355)
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      {direction.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Zone Configuration Section */}
        <div className="bg-white rounded-2xl mb-6 shadow-sm border overflow-hidden">
          <button
            onClick={() => toggleSection('zones')}
            className="w-full px-6 py-4 text-left bg-white hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <Zap className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Zone Configuration</h3>
            </div>
            {expandedSection === 'zones' ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
          
          {expandedSection === 'zones' && (
            <div className="px-6 pb-6 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-3 mt-4">
                {zones.map((zone) => (
                  <button
                    key={zone.id}
                    onClick={() => openZoneConfig(zone)}
                    className="bg-gray-50 hover:bg-gray-100 rounded-xl p-4 text-left transition-colors border"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-gray-900">{zone.name}</h4>
                        <p className="text-sm text-gray-500">
                          Ring {Math.round(zone.radius/10)} • {zone.count > 0 ? `(${zone.count})` : ''} 
                          {zone.sections && zone.sections.length > 0 ? ` ${zone.sections.length} section${zone.sections.length > 1 ? 's' : ''}` : ''}
                          {zone.parkAngles && zone.parkAngles.length > 0 ? ` ${zone.parkAngles.length} position${zone.parkAngles.length > 1 ? 's' : ''}` : ''}
                        </p>
                      </div>
                      <div 
                        className="w-6 h-6 rounded-full border-2"
                        style={{ 
                          backgroundColor: zone.active ? zone.color : 'transparent',
                          borderColor: zone.color 
                        }}
                      ></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style jsx="true">{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
      {currentView === 'map' ? renderMapView() : renderControlView()}

      {/* Zone Configuration Popup */}
      {selectedZone && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 mx-4 shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">{selectedZone.name} Configuration</h2>
              <button 
                onClick={closeZoneConfig}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Active Toggle */}
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">Active</span>
                <button
                  onClick={() => toggleZoneActive(selectedZone.id)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    selectedZone.active ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transform transition-transform ${
                    selectedZone.active ? 'translate-x-6' : 'translate-x-0.5'
                  }`}></div>
                </button>
              </div>

              {/* Radius Control */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">Ring Position</span>
                  <span className="text-sm text-gray-600">{selectedZone.radius}</span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="90"
                  step="5"
                  value={selectedZone.radius}
                  onChange={(e) => {
                    const newRadius = parseInt(e.target.value);
                    setZones(zones.map(zone => {
                      if (zone.id === selectedZone.id) {
                        const updatedZone = { ...zone, radius: newRadius };
                        setSelectedZone(updatedZone);
                        return updatedZone;
                      }
                      return zone;
                    }));
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none slider"
                  style={{
                    background: `linear-gradient(to right, ${selectedZone.color} 0%, ${selectedZone.color} ${((selectedZone.radius-25)/65)*100}%, #e5e7eb ${((selectedZone.radius-25)/65)*100}%, #e5e7eb 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Inner</span>
                  <span>Outer</span>
                </div>
              </div>

              {/* Sections or Park Positions Configuration */}
              {selectedZone.id === 'park' ? (
                /* Park Positions */
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium text-gray-900">Park Positions</span>
                    <button
                      onClick={() => addParkPosition(selectedZone.id, nudgeAngle)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Position</span>
                    </button>
                  </div>

                  {selectedZone.parkAngles && selectedZone.parkAngles.map((angle, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-medium text-gray-700">Position {index + 1}</span>
                        <button
                          onClick={() => removeParkPosition(selectedZone.id, index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                      
                      <div>
                        <label className="text-xs text-gray-600 block mb-1">Park Angle</label>
                        <input
                          type="number"
                          min="0"
                          max="360"
                          value={angle}
                          onChange={(e) => updateParkAngle(selectedZone.id, index, e.target.value)}
                          className="w-full px-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  ))}

                  {(!selectedZone.parkAngles || selectedZone.parkAngles.length === 0) && (
                    <p className="text-gray-500 text-sm text-center py-4">No park positions configured</p>
                  )}
                </div>
              ) : (
                /* Sections Configuration */
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium text-gray-900">Sections</span>
                    <button
                      onClick={() => addZoneSection(selectedZone.id)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>

                  {selectedZone.sections && selectedZone.sections.map((section, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-medium text-gray-700">Section {index + 1}</span>
                        {selectedZone.sections.length > 1 && (
                          <button
                            onClick={() => removeZoneSection(selectedZone.id, index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">Start Angle</label>
                          <input
                            type="number"
                            min="0"
                            max="360"
                            value={section.start}
                            onChange={(e) => updateSectionAngle(selectedZone.id, index, 'start', e.target.value)}
                            className="w-full px-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 block mb-1">End Angle</label>
                          <input
                            type="number"
                            min="0"
                            max="360"
                            value={section.end}
                            onChange={(e) => updateSectionAngle(selectedZone.id, index, 'end', e.target.value)}
                            className="w-full px-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Visual Preview */}
              {((selectedZone.sections && selectedZone.sections.length > 0) || (selectedZone.parkAngles && selectedZone.parkAngles.length > 0)) && (
                <div className="text-center">
                  <div className="w-32 h-32 mx-auto relative">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="2"/>
                      
                      {/* Render zone ring at specific radius */}
                      {selectedZone.sections && selectedZone.sections.map((section, index) => {
                        const startAngle = section.start - 90;
                        const endAngle = section.end - 90;
                        const largeArcFlag = (section.end - section.start) > 180 ? 1 : 0;
                        
                        // Scale radius for preview (max 40 in 100x100 viewBox)
                        const previewRadius = (selectedZone.radius / 85) * 40;
                        
                        const x1 = 50 + previewRadius * Math.cos((startAngle * Math.PI) / 180);
                        const y1 = 50 + previewRadius * Math.sin((startAngle * Math.PI) / 180);
                        const x2 = 50 + previewRadius * Math.cos((endAngle * Math.PI) / 180);
                        const y2 = 50 + previewRadius * Math.sin((endAngle * Math.PI) / 180);
                        
                        return (
                          <path
                            key={index}
                            d={`M ${x1} ${y1} A ${previewRadius} ${previewRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
                            fill="none"
                            stroke={selectedZone.color}
                            strokeWidth="3"
                          />
                        );
                      })}
                      
                      {/* Render park positions */}
                      {selectedZone.parkAngles && selectedZone.parkAngles.map((angle, index) => {
                        const adjustedAngle = angle - 90;
                        const previewRadius = (selectedZone.radius / 85) * 40;
                        const x = 50 + previewRadius * Math.cos((adjustedAngle * Math.PI) / 180);
                        const y = 50 + previewRadius * Math.sin((adjustedAngle * Math.PI) / 180);
                        
                        return (
                          <g key={`park-${index}`}>
                            <circle
                              cx={x}
                              cy={y}
                              r="4"
                              fill="white"
                              stroke={selectedZone.color}
                              strokeWidth="2"
                            />
                            <text
                              x={x}
                              y={y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="4"
                              fontWeight="bold"
                              fill={selectedZone.color}
                            >
                              P
                            </text>
                          </g>
                        );
                      })}
                      
                      <circle cx="50" cy="50" r="4" fill="#f8fafc"/>
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IrrigationRemote;