class SimulationRenderer {
    constructor(canvas, physics) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.physics = physics;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Centers for drawing
        this.cx = 0;
        this.cy = 0;
        this.scale = 1;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Position simulation on the left side to leave room for dashboard
        this.cx = this.canvas.width * 0.4;
        this.cy = this.canvas.height * 0.5;
        
        // Scale based on screen height
        this.scale = Math.min(this.canvas.height / 800, this.canvas.width / 1200);
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        this.ctx.translate(this.cx, this.cy);
        this.ctx.scale(this.scale, this.scale);

        const inst = this.physics.getInstantaneousValues();

        // 1. Draw Wires (Phase & Neutral)
        this.drawWires();

        // 2. Draw Rotor Disc
        this.drawRotorDisc();

        // 3. Draw Braking Magnet
        this.drawBrakingMagnet();

        // 4. Draw Series Electromagnet (Bottom)
        this.drawSeriesElectromagnet(inst);

        // 5. Draw Shunt Electromagnet (Top)
        this.drawShuntElectromagnet(inst);
        
        // 6. Draw Eddy Currents
        this.drawEddyCurrents(inst);

        this.ctx.restore();
    }
    
    drawWires() {
        this.ctx.save();
        this.ctx.lineWidth = 4;
        
        // Phase Wire (Top)
        this.ctx.strokeStyle = '#ef4444'; // Red for live
        this.ctx.beginPath();
        this.ctx.moveTo(-400, -250);
        this.ctx.lineTo(400, -250);
        this.ctx.stroke();
        this.ctx.fillStyle = '#ef4444';
        this.ctx.font = '16px Inter';
        this.ctx.fillText("PHASE (AC IN)", -390, -260);
        this.ctx.fillText("LOAD", 350, -260);

        // Neutral Wire (Bottom)
        this.ctx.strokeStyle = '#3b82f6'; // Blue for neutral
        this.ctx.beginPath();
        this.ctx.moveTo(-400, 250);
        this.ctx.lineTo(400, 250);
        this.ctx.stroke();
        this.ctx.fillStyle = '#3b82f6';
        this.ctx.fillText("NEUTRAL", -390, 240);

        // Load Resistor symbol on the right between Phase and Neutral
        this.ctx.beginPath();
        this.ctx.moveTo(350, -250);
        this.ctx.lineTo(350, -100);
        // Zigzag for resistor
        for(let i=0; i<5; i++) {
            this.ctx.lineTo(330, -80 + i*30);
            this.ctx.lineTo(370, -65 + i*30);
        }
        this.ctx.lineTo(350, 70);
        this.ctx.lineTo(350, 250);
        this.ctx.strokeStyle = '#f59e0b';
        this.ctx.stroke();
        
        this.ctx.restore();
    }

    drawShuntElectromagnet(inst) {
        this.ctx.save();
        
        // E-Core
        this.ctx.fillStyle = '#475569';
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.lineWidth = 2;
        
        // Base of E
        this.ctx.fillRect(-120, -200, 240, 40);
        this.ctx.strokeRect(-120, -200, 240, 40);
        
        // Left limb
        this.ctx.fillRect(-120, -160, 40, 80);
        this.ctx.strokeRect(-120, -160, 40, 80);
        
        // Center limb
        this.ctx.fillRect(-30, -160, 60, 100); // Center is longer
        this.ctx.strokeRect(-30, -160, 60, 100);
        
        // Right limb
        this.ctx.fillRect(80, -160, 40, 80);
        this.ctx.strokeRect(80, -160, 40, 80);
        
        // Copper Shading Bands on central limb
        this.ctx.fillStyle = '#b45309';
        this.ctx.fillRect(-35, -80, 20, 10);
        this.ctx.fillRect(15, -80, 20, 10);

        // Voltage Coil on Central Limb
        this.ctx.strokeStyle = '#3b82f6'; // Blue coil
        this.ctx.lineWidth = 6;
        for (let i = 0; i < 8; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(-40, -150 + i * 8);
            this.ctx.quadraticCurveTo(0, -140 + i * 8, 40, -150 + i * 8);
            this.ctx.stroke();
        }
        
        // Coil connections
        this.ctx.beginPath();
        this.ctx.moveTo(-40, -150);
        this.ctx.lineTo(-100, -150);
        this.ctx.lineTo(-100, -250); // Connect to Phase
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(40, -94);
        this.ctx.lineTo(150, -94);
        this.ctx.lineTo(150, 250); // Connect to Neutral
        this.ctx.stroke();

        // Magnetic Flux Lines (animated)
        this.drawFluxLines(-100, -80, -100, -20, inst.phi_p, 'rgba(59, 130, 246, 0.5)'); // Left limb
        this.drawFluxLines(0, -60, 0, -20, inst.phi_p, 'rgba(59, 130, 246, 0.5)'); // Center limb
        this.drawFluxLines(100, -80, 100, -20, inst.phi_p, 'rgba(59, 130, 246, 0.5)'); // Right limb

        this.ctx.restore();
    }

    drawSeriesElectromagnet(inst) {
        this.ctx.save();
        
        // U-Core
        this.ctx.fillStyle = '#475569';
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.lineWidth = 2;
        
        // Base of U
        this.ctx.fillRect(-80, 160, 160, 40);
        this.ctx.strokeRect(-80, 160, 160, 40);
        
        // Left limb
        this.ctx.fillRect(-80, 60, 40, 100);
        this.ctx.strokeRect(-80, 60, 40, 100);
        
        // Right limb
        this.ctx.fillRect(40, 60, 40, 100);
        this.ctx.strokeRect(40, 60, 40, 100);

        // Current Coil (Series)
        this.ctx.strokeStyle = '#ef4444'; // Red coil
        this.ctx.lineWidth = 8;
        
        // Left limb coil
        for (let i = 0; i < 5; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(-90, 80 + i * 15);
            this.ctx.quadraticCurveTo(-60, 90 + i * 15, -30, 80 + i * 15);
            this.ctx.stroke();
        }
        
        // Right limb coil
        for (let i = 0; i < 5; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(30, 80 + i * 15);
            this.ctx.quadraticCurveTo(60, 90 + i * 15, 90, 80 + i * 15);
            this.ctx.stroke();
        }
        
        // Coil connections (In series with phase)
        this.ctx.lineWidth = 4;
        // From Phase to left coil
        this.ctx.beginPath();
        this.ctx.moveTo(-90, 80);
        this.ctx.lineTo(-200, 80);
        this.ctx.lineTo(-200, -250);
        this.ctx.stroke();
        
        // Connect left coil to right coil
        this.ctx.beginPath();
        this.ctx.moveTo(-30, 140);
        this.ctx.quadraticCurveTo(0, 160, 30, 140);
        this.ctx.stroke();
        
        // Right coil to Load
        this.ctx.beginPath();
        this.ctx.moveTo(90, 80);
        this.ctx.lineTo(250, 80);
        this.ctx.lineTo(250, -250);
        this.ctx.stroke();

        // Electron animation in Series coil (speed based on current)
        this.drawElectrons(-200, -250, -200, 80, this.physics.current);
        this.drawElectrons(250, -250, 250, 80, -this.physics.current); // Opposite direction

        // Magnetic Flux Lines (animated, in phase with current)
        this.drawFluxLines(-60, 60, -60, 20, inst.phi_s, 'rgba(239, 68, 68, 0.5)'); // Left limb
        this.drawFluxLines(60, 60, 60, 20, inst.phi_s, 'rgba(239, 68, 68, 0.5)'); // Right limb

        this.ctx.restore();
    }

    drawRotorDisc() {
        this.ctx.save();
        
        // Draw Spindle (vertical shaft)
        this.ctx.fillStyle = '#cbd5e1';
        this.ctx.fillRect(-5, -60, 10, 120);
        
        // Gear at top (Pinion)
        this.ctx.fillStyle = '#64748b';
        this.ctx.fillRect(-15, -50, 30, 15);
        // Gear teeth
        for(let i=-10; i<=10; i+=5) {
             this.ctx.fillRect(i, -55, 2, 5);
        }
        
        // Disc in isometric/elliptical perspective
        this.ctx.translate(0, 0); // Center of disc
        
        // Rotate context for drawing disc markings
        this.ctx.rotate(this.physics.discAngle);

        // Disc Body (Aluminum)
        this.ctx.beginPath();
        
        // Revert rotation to draw ellipse properly
        this.ctx.rotate(-this.physics.discAngle);
        
        // Disc base
        this.ctx.fillStyle = 'rgba(226, 232, 240, 0.9)'; // Aluminum color
        this.ctx.strokeStyle = '#94a3b8';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 200, 40, 0, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();

        // Disc Rotation Indicator (a painted mark on the edge)
        // Calculate position on ellipse based on angle
        const markX = 200 * Math.cos(this.physics.discAngle);
        const markY = 40 * Math.sin(this.physics.discAngle);
        
        // Only draw mark if it's on the "front" half of the ellipse (y > 0)
        if (markY > -10) {
            this.ctx.fillStyle = '#ef4444'; // Red mark
            this.ctx.beginPath();
            this.ctx.arc(markX, markY, 6, 0, 2 * Math.PI);
            this.ctx.fill();
        }

        this.ctx.restore();
    }

    drawBrakingMagnet() {
        this.ctx.save();
        
        // C-shaped permanent magnet on the left edge of the disc
        this.ctx.fillStyle = '#334155';
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 2;
        
        // Top arm
        this.ctx.fillRect(-220, -30, 40, 20);
        this.ctx.strokeRect(-220, -30, 40, 20);
        
        // Bottom arm
        this.ctx.fillRect(-220, 10, 40, 20);
        this.ctx.strokeRect(-220, 10, 40, 20);
        
        // Back connecting piece
        this.ctx.fillRect(-240, -30, 20, 60);
        this.ctx.strokeRect(-240, -30, 20, 60);
        
        // Poles (N/S)
        this.ctx.fillStyle = '#ef4444'; // Red for North
        this.ctx.fillRect(-180, -30, 10, 20);
        this.ctx.fillStyle = '#3b82f6'; // Blue for South
        this.ctx.fillRect(-180, 10, 10, 20);
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = '12px Inter';
        this.ctx.fillText("N", -178, -15);
        this.ctx.fillText("S", -178, 25);

        this.ctx.restore();
    }

    drawFluxLines(x1, y1, x2, y2, intensity, color) {
        if (Math.abs(intensity) < 0.1) return;
        
        this.ctx.save();
        this.ctx.strokeStyle = color;
        // Map intensity to line width and opacity
        const absInt = Math.abs(intensity);
        this.ctx.lineWidth = 1 + absInt * 3;
        this.ctx.globalAlpha = absInt;

        // Animated dashed lines
        const dashOffset = (this.physics.simulationTime * 50 * Math.sign(intensity)) % 20;
        this.ctx.setLineDash([10, 10]);
        this.ctx.lineDashOffset = -dashOffset;

        this.ctx.beginPath();
        // 3 parallel lines
        for(let i=-1; i<=1; i++) {
             this.ctx.moveTo(x1 + i*10, y1);
             this.ctx.lineTo(x2 + i*10, y2);
        }
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawEddyCurrents(inst) {
        // Eddy currents on disc below Shunt and above Series
        // Combine intensities
        const intensity = Math.max(Math.abs(inst.phi_p), Math.abs(inst.phi_s));
        if (intensity < 0.1 || this.physics.voltage === 0 || this.physics.current === 0) return;

        this.ctx.save();
        this.ctx.strokeStyle = `rgba(16, 185, 129, ${intensity * 0.8})`; // Green swirling
        this.ctx.lineWidth = 2;

        const time = this.physics.simulationTime * 5;
        
        // Center of the E-core/U-core gap on the disc is roughly (0, 0)
        // Draw expanding/contracting circles
        for (let i = 0; i < 3; i++) {
            const radius = 10 + ((time * 20 + i * 15) % 40);
            this.ctx.beginPath();
            // Scale Y to match disc ellipse
            this.ctx.ellipse(0, 0, radius * 2, radius * 0.4, 0, 0, 2 * Math.PI);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawElectrons(x1, y1, x2, y2, currentMag) {
        if (currentMag === 0) return;
        
        this.ctx.save();
        this.ctx.fillStyle = '#fbbf24'; // Yellow electrons
        
        const speed = currentMag * 20; // Pixels per second
        const dist = Math.hypot(x2-x1, y2-y1);
        const timeOffset = (this.physics.simulationTime * speed) % 30;
        
        const dx = (x2-x1)/dist;
        const dy = (y2-y1)/dist;
        
        for (let d = timeOffset; d < dist; d += 30) {
            const ex = x1 + dx * d;
            const ey = y1 + dy * d;
            this.ctx.beginPath();
            this.ctx.arc(ex, ey, 3, 0, Math.PI*2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
}
