document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    // Initial Load Animations
    const tl = gsap.timeline();

    tl.from('.reveal-text', {
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.2
    })
    .from('.reveal-subtext', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, '-=0.6')
    .from('.reveal-btn', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out'
    }, '-=0.4')
    .from('nav', {
        y: -50,
        opacity: 0,
        duration: 0.8,
        ease: 'expo.out'
    }, '-=1');

    // Scroll Reveal for Symptoms Section
    gsap.fromTo('#analyze h2', {
        x: -100,
        opacity: 0,
    }, {
        scrollTrigger: {
            trigger: '#analyze',
            start: 'top 80%',
            toggleActions: 'play none none none',
            once: true
        },
        x: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out'
    });

    gsap.fromTo('.symptom-pill', {
        scale: 0.8,
        opacity: 0,
        visibility: 'hidden'
    }, {
        scrollTrigger: {
            trigger: '.symptoms-grid',
            start: 'top 90%',
            toggleActions: 'play none none none',
            once: true
        },
        scale: 1,
        opacity: 1,
        visibility: 'visible',
        duration: 0.5,
        stagger: {
            amount: 1,
            grid: 'auto',
            from: 'start'
        },
        ease: 'back.out(1.7)'
    });

    // Magnetic Button Effect
    const btns = document.querySelectorAll('.btn');
    btns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: 'elastic.out(1, 0.3)'
            });
        });
    });
});
