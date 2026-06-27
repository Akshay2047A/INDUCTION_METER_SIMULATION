class PhysicsEngine {
    constructor() {
        // State variables
        this.voltage = 240; // V
        this.current = 10;  // A
        this.powerFactor = 0.8; // cos(phi)
        
        // Physics constants
        this.meterConstant = 1200; // rev/kWh (typical value)
        this.baseTorqueConstant = 0.01; // arbitrary scaling factor for simulation visuals
        this.inertia = 5.0; // Disc inertia
        this.friction = 0.05; // Mechanical friction
        
        // Dynamic variables
        this.discSpeedRPM = 0;
        this.discAngle = 0; // Radians
        this.energyConsumed = 0; // kWh
        
        // Time tracking
        this.lastTime = performance.now();
        this.simulationTime = 0; // Elapsed simulation time in seconds
    }

    updateInputs(v, i, pf) {
        this.voltage = v;
        this.current = i;
        this.powerFactor = pf;
    }

    update(currentTime) {
        const dt = (currentTime - this.lastTime) / 1000.0; // seconds
        this.lastTime = currentTime;
        this.simulationTime += dt;

        // Active Power P = V * I * cos(phi)
        const activePower = this.voltage * this.current * this.powerFactor;

        // Driving Torque Td is proportional to Active Power
        const drivingTorque = activePower * this.baseTorqueConstant;

        // Braking Torque Tb is proportional to Speed (eddy current braking from permanent magnet)
        const brakingConstant = 1.5; 
        const brakingTorque = this.discSpeedRPM * brakingConstant;

        // Net Torque = Td - Tb - Friction
        let netTorque = drivingTorque - brakingTorque;
        
        // Apply static friction (if speed is 0 and torque is too low to start)
        if (Math.abs(this.discSpeedRPM) < 0.1 && Math.abs(drivingTorque) < this.friction) {
             netTorque = 0;
             this.discSpeedRPM = 0;
        } else {
             // Dynamic friction
             netTorque -= Math.sign(this.discSpeedRPM) * this.friction;
        }

        // Angular acceleration
        const angularAcc = netTorque / this.inertia;

        // Update speed
        this.discSpeedRPM += angularAcc * dt;
        
        // Clamp speed to 0 if it slightly overshoots due to friction
        if (drivingTorque === 0 && Math.abs(this.discSpeedRPM) < 1) {
            this.discSpeedRPM = 0;
        }

        // Update angle (RPM to Radians per second: 1 RPM = 2PI / 60 rad/s)
        const radPerSec = this.discSpeedRPM * (Math.PI / 30);
        this.discAngle += radPerSec * dt;
        
        // Keep angle bounded
        this.discAngle = this.discAngle % (Math.PI * 2);

        // Update Energy Consumed (kWh)
        // Power is in Watts. Energy (kWh) = Power(W) * time(hours) / 1000
        // dt is in seconds. dt(hours) = dt / 3600
        if (activePower > 0) {
             const energyIncrement = (activePower * (dt / 3600)) / 1000;
             this.energyConsumed += energyIncrement;
        }
    }
    
    // Helper to get instantaneous AC values for visualization
    getInstantaneousValues() {
        const frequency = 50; // Hz
        const omega = 2 * Math.PI * frequency;
        const t = this.simulationTime;
        
        // Voltage reference: V(t) = V_peak * sin(wt)
        const vInstant = this.voltage * Math.SQRT2 * Math.sin(omega * t);
        
        // Current lags voltage by angle phi
        const phi = Math.acos(this.powerFactor);
        const iInstant = this.current * Math.SQRT2 * Math.sin(omega * t - phi);
        
        // Shunt flux lags voltage by exactly 90 deg (PI/2)
        const phi_p = Math.sin(omega * t - Math.PI/2);
        
        // Series flux is in phase with load current
        const phi_s = Math.sin(omega * t - phi);

        return {
            vInstant,
            iInstant,
            phi_p,
            phi_s,
            phi // Phase angle in radians
        };
    }
}
