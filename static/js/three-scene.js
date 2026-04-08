import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class AdvancedBioScene {
    constructor() {
        this.container = document.body;
        this.canvas = document.createElement('div');
        this.canvas.id = 'three-canvas';
        this.container.appendChild(this.canvas);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.canvas.appendChild(this.renderer.domElement);

        this.dnaGroup = new THREE.Group();
        this.scene.add(this.dnaGroup);

        this.clock = new THREE.Clock();
        this.mouse = new THREE.Vector2();
        
        this.init();
        this.animate();
        this.events();
    }

    init() {
        // DNA Strands - Using TubeGeometry for a more organic feel
        const curve1 = new THREE.CatmullRomCurve3([]);
        const curve2 = new THREE.CatmullRomCurve3([]);
        
        const points1 = [];
        const points2 = [];
        const rows = 100;
        const radius = 4;
        const height = 30;

        for (let i = 0; i < rows; i++) {
            const y = (i / rows) * height - height / 2;
            const angle = (i / rows) * Math.PI * 4;
            
            points1.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
            points2.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
            
            // Add connector rungs occasionally
            if (i % 5 === 0) {
                this.createRung(points1[i], points2[i]);
            }
        }

        const tubeGeom1 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points1), 100, 0.08, 8, false);
        const tubeGeom2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points2), 100, 0.08, 8, false);
        
        const tubeMat1 = new THREE.MeshPhongMaterial({ color: 0xff0f39, emissive: 0xff0f39, emissiveIntensity: 0.8 });
        const tubeMat2 = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.2 });

        this.strand1 = new THREE.Mesh(tubeGeom1, tubeMat1);
        this.strand2 = new THREE.Mesh(tubeGeom2, tubeMat2);
        
        this.dnaGroup.add(this.strand1);
        this.dnaGroup.add(this.strand2);

        // Add Floating "Bio-Particles"
        this.createParticles();

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
        this.scene.add(ambientLight);

        const p1 = new THREE.PointLight(0xff0f39, 2);
        p1.position.set(10, 10, 10);
        this.scene.add(p1);

        const p2 = new THREE.PointLight(0xffffff, 2);
        p2.position.set(-10, -10, 10);
        this.scene.add(p2);

        this.camera.position.z = 18;
    }

    createRung(p1, p2) {
        const geometry = new THREE.CylinderGeometry(0.02, 0.02, p1.distanceTo(p2));
        const material = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 });
        const rung = new THREE.Mesh(geometry, material);
        
        rung.position.copy(p1).add(p2).multiplyScalar(0.5);
        rung.lookAt(p1);
        rung.rotateX(Math.PI / 2);
        this.dnaGroup.add(rung);
    }

    createParticles() {
        const geom = new THREE.SphereGeometry(0.05, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff0f39, transparent: true, opacity: 0.4 });
        
        for (let i = 0; i < 50; i++) {
            const p = new THREE.Mesh(geom, mat.clone());
            p.material.color.set(Math.random() > 0.5 ? 0xff0f39 : 0xffffff);
            p.position.set(
                (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 30
            );
            p.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02
            );
            this.scene.add(p);
            this.particles = this.particles || [];
            this.particles.push(p);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const time = this.clock.getElapsedTime();

        this.dnaGroup.rotation.y += 0.003;
        this.dnaGroup.rotation.x = Math.sin(time * 0.5) * 0.1;

        // Organic "Wobble" - Vertex manipulation simulation
        this.strand1.position.x = Math.sin(time) * 0.2;
        this.strand2.position.x = Math.cos(time) * 0.2;

        if (this.particles) {
            this.particles.forEach(p => {
                p.position.add(p.userData.velocity);
                if (Math.abs(p.position.x) > 15) p.userData.velocity.x *= -1;
                if (Math.abs(p.position.y) > 15) p.userData.velocity.y *= -1;
            });
        }

        this.renderer.render(this.scene, this.camera);
    }

    events() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
            this.mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
            
            gsap.to(this.dnaGroup.rotation, {
                y: this.dnaGroup.rotation.y + this.mouse.x * 0.5,
                x: this.mouse.y * 0.3,
                duration: 2,
                ease: 'power2.out'
            });
        });
    }
}

export class ParticleExplosion {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.getElementById('explosion-canvas').appendChild(this.renderer.domElement);

        this.particles = [];
        this.init();
        this.animate();
    }

    init() {
        const geometry = new THREE.IcosahedronGeometry(0.1, 0);
        const material = new THREE.MeshBasicMaterial({ color: 0xff0f39, transparent: true });

        for (let i = 0; i < 300; i++) {
            const particle = new THREE.Mesh(geometry, material.clone());
            particle.position.set(0, 0, 0);
            const speed = 0.2 + Math.random() * 0.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            particle.userData.velocity = new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.sin(phi) * Math.sin(theta) * speed,
                Math.cos(phi) * speed
            );
            this.scene.add(particle);
            this.particles.push(particle);
        }
        this.camera.position.z = 10;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.particles.forEach(p => {
            p.position.add(p.userData.velocity);
            p.material.opacity -= 0.008;
            p.scale.multiplyScalar(0.98);
        });
        this.renderer.render(this.scene, this.camera);
    }
}
