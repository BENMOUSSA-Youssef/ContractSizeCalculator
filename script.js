document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const calculateBtn = document.getElementById('calculateBtn');
    const riskInput = document.getElementById('riskAmount');
    const stopLossInput = document.getElementById('stopLoss');
    const resultsSection = document.getElementById('resultsSection');

    const eminiResult = document.getElementById('eminiResult');
    const microResult = document.getElementById('microResult');
    const eminiRiskPerContract = document.getElementById('eminiRiskPerContract');
    const microRiskPerContract = document.getElementById('microRiskPerContract');
    const resultBreakdown = document.getElementById('resultBreakdown');

    // Step indicators
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');
    const step4 = document.getElementById('step4');
    const stepLines = document.querySelectorAll('.step-line');

    // Track step progress based on input focus
    riskInput.addEventListener('focus', () => {
        updateSteps(1);
    });

    riskInput.addEventListener('input', () => {
        if (riskInput.value) {
            updateSteps(2);
        } else {
            updateSteps(1);
        }
        clearError(riskInput);
    });

    stopLossInput.addEventListener('focus', () => {
        if (riskInput.value) {
            updateSteps(2);
        }
    });

    stopLossInput.addEventListener('input', () => {
        if (riskInput.value && stopLossInput.value) {
            updateSteps(3);
        } else if (riskInput.value) {
            updateSteps(2);
        }
        clearError(stopLossInput);
    });

    // Calculate on button click
    calculateBtn.addEventListener('click', () => {
        calculate();
    });

    // Also calculate on Enter key in either input
    riskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') calculate();
    });
    stopLossInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') calculate();
    });

    function calculate() {
        const risk = parseFloat(riskInput.value);
        const stopLoss = parseFloat(stopLossInput.value);

        let hasError = false;

        if (isNaN(risk) || risk <= 0) {
            showError(riskInput);
            hasError = true;
        }

        if (isNaN(stopLoss) || stopLoss <= 0) {
            showError(stopLossInput);
            hasError = true;
        }

        if (hasError) return;

        // Logic
        // E-mini: 1 point = $50 per contract (ES futures standard)
        // Micro: 1 point = $5 per contract (MES futures standard)
        // 1 E-mini = 10 Micro contracts

        const riskPerEmini = stopLoss * 20;
        const riskPerMicro = stopLoss * 2;

        const eminiContracts = risk / riskPerEmini;
        const microContracts = risk / riskPerMicro;

        // Animate results
        eminiResult.innerHTML = formatNumber(eminiContracts);
        microResult.innerHTML = formatNumber(microContracts);

        eminiRiskPerContract.textContent = `$${riskPerEmini.toFixed(2)} risk per contract`;
        microRiskPerContract.textContent = `$${riskPerMicro.toFixed(2)} risk per contract`;

        // Breakdown
        const roundedEmini = Math.floor(eminiContracts);
        const roundedMicro = Math.floor(microContracts);
        resultBreakdown.innerHTML = `
            <strong>Recommendation:</strong> Trade <strong>${roundedEmini}</strong> E-mini 
            ${roundedEmini !== 1 ? 'contracts' : 'contract'} or 
            <strong>${roundedMicro}</strong> Micro 
            ${roundedMicro !== 1 ? 'contracts' : 'contract'} 
            to stay within your <strong>$${risk.toFixed(0)}</strong> risk limit 
            with a <strong>${stopLoss}</strong>-point stop loss.
        `;

        // Show results
        resultsSection.classList.add('visible');

        // Update steps
        updateSteps(4);

        // Smooth scroll to results on mobile
        if (window.innerWidth <= 640) {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function formatNumber(num) {
        const split = num.toFixed(2).split('.');
        const whole = split[0];
        const decimal = split[1];

        if (decimal === '00') {
            return whole;
        }

        return `${whole}<span class="decimal">.${decimal}</span>`;
    }

    function showError(input) {
        const wrapper = input.closest('.input-wrapper');
        wrapper.classList.add('error');
        setTimeout(() => wrapper.classList.remove('error'), 600);
    }

    function clearError(input) {
        const wrapper = input.closest('.input-wrapper');
        wrapper.classList.remove('error');
    }

    function updateSteps(currentStep) {
        const steps = [step1, step2, step3, step4];

        steps.forEach((step, index) => {
            step.classList.remove('active', 'completed');

            if (index < currentStep - 1) {
                step.classList.add('completed');
                // Replace dot with checkmark
                step.querySelector('.step-dot').innerHTML = '✓';
            } else if (index === currentStep - 1) {
                step.classList.add('active');
                step.querySelector('.step-dot').innerHTML = (index + 1).toString();
            } else {
                step.querySelector('.step-dot').innerHTML = (index + 1).toString();
            }
        });

        // Update step lines
        stepLines.forEach((line, index) => {
            line.classList.remove('completed');
            if (index < currentStep - 1) {
                line.classList.add('completed');
            }
        });
    }
});
