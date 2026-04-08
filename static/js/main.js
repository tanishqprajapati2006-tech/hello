document.addEventListener('DOMContentLoaded', () => {
    const symptomsGrid = document.getElementById('symptoms-grid');
    const searchInput = document.getElementById('symptom-search');
    const predictBtn = document.getElementById('predict-btn');
    const predictDrawer = document.getElementById('predict-drawer');
    const countNum = document.getElementById('count-num');
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    const scanningHud = document.getElementById('scanning-hud');
    const scanData = document.getElementById('scan-data');

    let selectedSymptoms = new Set();

    // Custom Cursor Logic
    window.addEventListener('mousemove', (e) => {
        gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0 });
        gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.15 });
    });

    // Symptom Selection
    symptomsGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('symptom-pill')) {
            const symptom = e.target.dataset.symptom;
            
            if (selectedSymptoms.has(symptom)) {
                selectedSymptoms.delete(symptom);
                e.target.classList.remove('selected');
                gsap.to(e.target, { backgroundColor: 'transparent', color: 'var(--text-muted)', scale: 1, duration: 0.3 });
            } else {
                selectedSymptoms.add(symptom);
                e.target.classList.add('selected');
                gsap.to(e.target, { backgroundColor: 'var(--primary-accent)', color: '#000', scale: 1.05, duration: 0.3 });
            }

            // Update Drawer
            countNum.innerText = selectedSymptoms.size;
            if (selectedSymptoms.size > 0) {
                gsap.to(predictDrawer, { y: 0, duration: 0.6, ease: 'expo.out' });
            } else {
                gsap.to(predictDrawer, { y: '100%', duration: 0.6, ease: 'expo.in' });
            }
        }
    });

    // Search Filtering & Autocomplete
    const autocompleteDropdown = document.getElementById('autocomplete-dropdown');
    
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase().trim();
        const pills = document.querySelectorAll('.symptom-pill');
        
        if (!term) {
            autocompleteDropdown.style.display = 'none';
            pills.forEach(pill => {
                pill.style.display = 'block';
                gsap.to(pill, { opacity: 1, scale: 1, duration: 0.3 });
            });
            return;
        }

        autocompleteDropdown.innerHTML = '';
        let matchCount = 0;

        pills.forEach(pill => {
            const text = pill.innerText.toLowerCase();
            const rawSymptom = pill.dataset.symptom;
            
            if (text.includes(term)) {
                pill.style.display = 'block';
                gsap.to(pill, { opacity: 1, scale: 1, duration: 0.3 });
                
                // Add to autocomplete dropdown
                const item = document.createElement('div');
                item.style.padding = '1rem';
                item.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
                item.style.cursor = 'pointer';
                item.style.fontFamily = "'Space Grotesk'";
                item.style.fontSize = "0.8rem";
                item.style.color = "#fff";
                item.innerText = pill.innerText;
                
                // Hover effect
                item.addEventListener('mouseenter', () => item.style.background = 'rgba(255,15,57,0.2)');
                item.addEventListener('mouseleave', () => item.style.background = 'transparent');
                
                // Click to select
                item.addEventListener('click', () => {
                    if (!selectedSymptoms.has(rawSymptom)) {
                        selectedSymptoms.add(rawSymptom);
                        pill.classList.add('selected');
                        gsap.to(pill, { backgroundColor: 'var(--primary-accent)', color: '#000', scale: 1.05, duration: 0.3 });
                        
                        countNum.innerText = selectedSymptoms.size;
                        gsap.to(predictDrawer, { y: 0, duration: 0.6, ease: 'expo.out' });
                    }
                    searchInput.value = '';
                    searchInput.dispatchEvent(new Event('input'));
                });

                autocompleteDropdown.appendChild(item);
                matchCount++;
            } else {
                gsap.to(pill, { opacity: 0, scale: 0.8, duration: 0.3, onComplete: () => pill.style.display = 'none' });
            }
        });

        autocompleteDropdown.style.display = matchCount > 0 ? 'flex' : 'none';
    });

    document.addEventListener('click', (e) => {
        if (e.target !== searchInput && e.target !== autocompleteDropdown) {
            if(autocompleteDropdown) autocompleteDropdown.style.display = 'none';
        }
    });

    const generateScanData = () => {
        const data = [
            "CONNECTING_TO_GLOBAL_PATHOGEN_DB...",
            "ISOLATING_CELLULAR_RESIDUE...",
            "ANALYZING_BLOOD_CONSTITUENTS...",
            "MAPPING_NEURAL_PATHWAYS...",
            "IDENTIFYING_PATHOGEN_SIGNATURE...",
            "CROSS_REFERENCING_CLINICAL_RECORDS...",
            "CALCULATING_PROBABILITY_VECTORS...",
            "SYSTEM_READY_FOR_PROGNOSIS..."
        ];
        let index = 0;
        const interval = setInterval(() => {
            if (index >= data.length) {
                clearInterval(interval);
                return;
            }
            const p = document.createElement('div');
            p.innerText = `> ${data[index]}`;
            scanData.appendChild(p);
            index++;
        }, 400);
    };

    const extractBtn = document.getElementById('extract-btn');
    const smartInput = document.getElementById('smart-input');

    // Smart Extraction Logic
    extractBtn.addEventListener('click', () => {
        const text = smartInput.value.toLowerCase();
        if (!text) return;

        extractBtn.innerText = "EXTRACTING...";
        
        const pills = document.querySelectorAll('.symptom-pill');
        let found = 0;

        pills.forEach(pill => {
            const symptomName = pill.dataset.symptom.replace(/_/g, ' ').toLowerCase();
            // Fuzzy match: check if the text contains the symptom name or parts of it
            if (text.includes(symptomName)) {
                if (!selectedSymptoms.has(pill.dataset.symptom)) {
                    selectedSymptoms.add(pill.dataset.symptom);
                    pill.classList.add('selected');
                    gsap.to(pill, { backgroundColor: 'var(--primary-accent)', color: '#000', scale: 1.05, duration: 0.3 });
                    found++;
                }
            }
        });

        // Update Drawer
        countNum.innerText = selectedSymptoms.size;
        if (selectedSymptoms.size > 0) {
            gsap.to(predictDrawer, { y: 0, duration: 0.6, ease: 'expo.out' });
        }

        setTimeout(() => {
            if (found > 0) {
                extractBtn.innerText = `IDENTIFIED ${found} NEW VECTORS`;
            } else {
                extractBtn.innerText = "NO MATCHES - DESCRIBE PHYSICAL FEELINGS";
                gsap.to(smartInput, { borderColor: '#ff0000', duration: 0.3, yoyo: true, repeat: 3 });
            }
            setTimeout(() => extractBtn.innerText = "EXTRACT SYMPTOMS", 3000);
        }, 1000);
    });

    // Predict Action
    predictBtn.addEventListener('click', async () => {
        if (selectedSymptoms.size === 0) return;

        // Trigger Scanning HUD
        scanningHud.style.display = 'flex';
        gsap.from(scanningHud, { opacity: 0, duration: 0.5 });
        generateScanData();

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symptoms: Array.from(selectedSymptoms) })
            });

            const result = await response.json();
            
            if (result.top_3 && result.top_3.length > 0) {
                // Wait for dramatic effect
                setTimeout(() => {
                    gsap.to('body', {
                        opacity: 0,
                        duration: 1,
                        onComplete: () => {
                            const top3Str = JSON.stringify(result.top_3);
                            const sympStr = Array.from(selectedSymptoms).join(',');
                            window.location.href = `/result?disease=${encodeURIComponent(result.top_3[0].disease)}&symptoms=${encodeURIComponent(sympStr)}&top3=${encodeURIComponent(top3Str)}`;
                        }
                    });
                }, 3000); // 3 seconds of "scanning"
            }
        } catch (err) {
            console.error(err);
            scanningHud.style.display = 'none';
            alert("SCAN INTERRUPTED - RETRY");
        }
    });
    // Reset System
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            selectedSymptoms.clear();
            const pills = document.querySelectorAll('.symptom-pill');
            pills.forEach(pill => {
                pill.classList.remove('selected');
                gsap.to(pill, { backgroundColor: 'rgba(20, 20, 20, 1)', color: '#ffffff', scale: 1, duration: 0.3 });
            });
            countNum.innerText = "0";
            gsap.to(predictDrawer, { y: '100%', duration: 0.6, ease: 'expo.in' });
            searchInput.value = '';
            smartInput.value = '';
            // Trigger a search reset
            pills.forEach(pill => {
                pill.style.display = 'block';
                gsap.to(pill, { opacity: 1, scale: 1, duration: 0.3 });
            });
        });
    }
});
