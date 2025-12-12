import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class AvatarController {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.model = null;
        this.mixer = null;
        this.animations = {};
        this.actions = {};
        this.activeAction = null;
        this.clock = new THREE.Clock();
        
        this.init();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x111827); // Dark blue/gray matching UI
        this.scene.fog = new THREE.Fog(0x111827, 10, 50);

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.25, 100);
        this.camera.position.set(-5, 3, 10);
        this.camera.lookAt(0, 2, 0);

        // Lights
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 3);
        hemiLight.position.set(0, 20, 0);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 3);
        dirLight.position.set(0, 20, 10);
        this.scene.add(dirLight);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
        this.container.appendChild(this.renderer.domElement);

        // Load Model
        this.loadModel();

        // Handle Resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Start Loop
        this.animate();
    }

    loadModel() {
        const loader = new GLTFLoader();
        // Using RobotExpressive as it has built-in emotions and gestures
        loader.load('https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb', (gltf) => {
            this.model = gltf.scene;
            this.scene.add(this.model);

            this.mixer = new THREE.AnimationMixer(this.model);

            // Extract animations
            const states = ['Idle', 'Walking', 'Running', 'Dance', 'Death', 'Sitting', 'Standing'];
            const emotes = ['Jump', 'Yes', 'No', 'Wave', 'Punch', 'ThumbsUp'];

            gltf.animations.forEach((clip) => {
                const action = this.mixer.clipAction(clip);
                this.actions[clip.name] = action;
                
                if (states.indexOf(clip.name) >= 0 || emotes.indexOf(clip.name) >= 0) {
                     action.clampWhenFinished = true;
                     action.loop = emotes.indexOf(clip.name) >= 0 ? THREE.LoopOnce : THREE.LoopRepeat;
                }
            });

            // Start Idle
            this.playAction('Idle');
        });
    }

    playAction(name) {
        if (!this.actions[name]) {
            console.warn(`Animation ${name} not found`);
            return;
        }

        const newAction = this.actions[name];
        
        // If playing an emote, fade to it then back to idle
        if (name !== 'Idle' && name !== 'Walking' && name !== 'Running') {
             newAction.reset();
             newAction.play();
             // Return to idle after
             this.mixer.addEventListener('finished', (e) => {
                 if (e.action === newAction) {
                     this.fadeToAction('Idle', 0.5);
                 }
             });
        } else {
             this.fadeToAction(name, 0.5);
        }
    }

    fadeToAction(name, duration) {
        const previousAction = this.activeAction;
        const activeAction = this.actions[name];

        if (previousAction !== activeAction) {
            previousAction.fadeOut(duration);
        }

        activeAction
            .reset()
            .setEffectiveTimeScale(1)
            .setEffectiveWeight(1)
            .fadeIn(duration)
            .play();

        this.activeAction = activeAction;
    }

    // Called based on text analysis
    triggerEmotion(emotion) {
        // Simple mapping
        const map = {
            'happy': 'Dance',
            'excited': 'Jump',
            'sad': 'Death', // Dramatic, but effectively "down"
            'agree': 'Yes',
            'disagree': 'No',
            'greeting': 'Wave',
            'thanks': 'ThumbsUp'
        };

        const actionName = map[emotion];
        if (actionName) {
            this.playAction(actionName);
        }
    }

    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = this.clock.getDelta();
        if (this.mixer) this.mixer.update(dt);
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}
