document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Canvas and Engine
    const canvas = document.getElementById('simCanvas');
    const physics = new PhysicsEngine();
    const renderer = new SimulationRenderer(canvas, physics);

    // 2. DOM Elements for Inputs
    const voltageSlider = document.getElementById('voltageSlider');
    const loadSlider = document.getElementById('loadSlider');
    const pfSlider = document.getElementById('pfSlider');
    
    const voltageVal = document.getElementById('voltageVal');
    const loadVal = document.getElementById('loadVal');
    const pfVal = document.getElementById('pfVal');

    // 3. DOM Elements for HUD
    const hudVoltage = document.getElementById('hudVoltage');
    const hudCurrent = document.getElementById('hudCurrent');
    const hudPower = document.getElementById('hudPower');
    const hudSpeed = document.getElementById('hudSpeed');
    const hudEnergy = document.getElementById('hudEnergy');

    // 4. Event Listeners for UI
    function updateInputs() {
        const v = parseFloat(voltageSlider.value);
        const i = parseFloat(loadSlider.value);
        const pf = parseFloat(pfSlider.value);
        
        voltageVal.innerText = v;
        loadVal.innerText = i;
        pfVal.innerText = pf.toFixed(2);

        physics.updateInputs(v, i, pf);
    }

    voltageSlider.addEventListener('input', updateInputs);
    loadSlider.addEventListener('input', updateInputs);
    pfSlider.addEventListener('input', updateInputs);

    // 5. Main Animation Loop
    function animate(currentTime) {
        // Physics step
        physics.update(currentTime);
        
        // Render step
        renderer.draw();
        
        // Update HUD (throttle updates slightly for readability if needed, but 60fps is fine for small DOM)
        hudVoltage.innerText = physics.voltage.toFixed(1) + ' V';
        hudCurrent.innerText = physics.current.toFixed(1) + ' A';
        
        const activePower = physics.voltage * physics.current * physics.powerFactor;
        hudPower.innerText = activePower.toFixed(0) + ' W';
        
        hudSpeed.innerText = Math.abs(physics.discSpeedRPM).toFixed(1) + ' RPM';
        hudEnergy.innerText = physics.energyConsumed.toFixed(6) + ' kWh';

        requestAnimationFrame(animate);
    }

    // Start simulation
    updateInputs();
    requestAnimationFrame(animate);
});
