import { buildProgramFromSources, loadShadersFromURLS, loadJSONFile, setupWebGL } from "../../libs/utils.js";
import { ortho, lookAt, flatten, vec3, inverse, mult, vec4, mat4, normalMatrix , add, scale, rotateX, rotateY, perspective} from "../../libs/MV.js";
import { modelView, loadMatrix, multRotationX, multRotationY, multRotationZ, multScale, multTranslation, popMatrix, pushMatrix } from "../../libs/stack.js";


import * as TORUS from '../../libs/objects/torus.js';
import * as SPHERE from '../../libs/objects/sphere.js';
import * as CUBE from '../../libs/objects/cube.js';
import * as CYLINDER from '../../libs/objects/cylinder.js'
import * as BUNNY from '../../libs/objects/bunny.js'

/** @type WebGLRenderingContext */
let gl;

let time = 0;      
// Drawing mode 
let mode;               
let uColor;

let deslocation = 0;
let cannonRotation = 0;
let cannonMovement = 0;
let tomatos = [];
let multipleViews = false;
let gameModeOn = false;
let bunnyMV;
let bunnyTranslation;

let gamma = 60;
let theta = 50;
let l = 0.3;
const maxL = 1;
const minL = 0.1;

let SCALE = 1500;
let TIME_DELTA = 1/60;
let TANK_SCALE = 150;

//CSS Constats / Variables
const keysContent = document.getElementById("keysContent");
const gameButton = document.getElementById("startGameButton");
const gameDisplay = document.getElementById("gameDisplay");
const hitsDisplay = document.getElementById("hits");
let hits = 0;

const TANK_SCALE_RESIZER = 10;
const MAX_TANK_SIZE = 1000;
const MIN_TANK_SIZE = 10;
const MAX_CANNON_MOVEMENT = 30;
const MIN_CANNON_MOVEMENT = -5;
const CANNON_MOVEMENT_DELTA = 1;
const CANNON_ROTATION_DELTA = 2;
const DESLOCATION_DELTA = 15;
const ZOOM_SCALE = 1.1;
const GRAVITY_ADJUSTMENT = 150;
const A = vec4(0, -1, 0, 0);    //matrix for acceleration


/* WHEELS AND BOTTOM PARTS VARIABLES */
let WHEEL_SCALE; 
let SCREW_SCALE;
let SCREW_HEIGHT;
let UP_COVER_LENGTH;
let UP_COVER_HEIGHT;
let UP_COVER_WIDT;
let DOWN_COVER_LENGTH_P1;
let DOWN_COVER_LENGTH_P2;
let DOWN_COVER_HEIGHT;
let DIST_BETWEEN_WHEELS;
let BOTTOM_WIDTH;
let BOTTOM_LENGTH;  
let BOTTOM_HEIGHT;
let BACK_LENGTH;
let EXHAUST_HEIGHT;
let EXHAUST_LENGTH; 
let COVER_LENGTH;  
let COVER_HEIGHT;
let BOTTOM_FLOOR_HEIGHT;
let COVER_FLOOR_HEIGHT;
    
/* CANNON VARIABLES*/
let PIPE_SCALE;
let PIPESTART_HEIGHT;
let PIPESTART_WIDTH;
let PIPEMIDDLE_WIDTH;
let PIPEMIDDLE_HEIGHT;
let PIPEJOINT_WIDTH;
let PIPEJOINT_HEIGHT;
let PIPEEND_HEIGHT;
let PIPE_OFFSET;
let PIPEJOINT_OFFSET;
let PIPEEND_OFFSET;
let CANNONBASE_LENGTH;
let CANNONBASE_HEIGHT;  
let CANNONBASE_WIDTH;
let CANNONBASE_WIDTH_EXTRA;
let CANNON_TOPBASE_LENGTH;
let CANNON_TOPBASE_HEIGHT;
let CANNON_TOPBASE_WIDTH;
let CANNON_TOPBASE_WIDTH_EXTRA;
let CANNON_TOPBASE_HEIGHT_EXTRA;
let CANNONBASE_FLOOR_HEIGHT;
let CANNON_FULLPIPE_BASE_HEIGHT;
let CANNON_FULLPIPE_OFFSET;

let TOMATO_SCALE;

/* FLOOR CONSTANTS */
const COLOR_DARK_SQUARE = vec3(0.5, 0.5, 0.7);
const COLOR_LIGTH_SQUARE = vec3(0.7, 0.7, 0.8);
const SQUARE_SCALE = 250;
const SQUARE_HEIGHT = 25;
const SQUARE_NUMBER = 13;

/* VIEWS CONSTANTS / VARIABLES*/
const FRONT_VIEW =  [vec3(0,0.6,1),vec3(0,0.6,0),vec3(0,1,0)];
const LEFT_VIEW = [vec3(-1,0.6,0),vec3(0,0.6,0),vec3(0,1,0)];
const TOP_VIEW = [vec3(0,1.6,0),vec3(0,0.6,0),vec3(0,0,-1)];
const AXONOMETRIC_VIEW = [vec3(0,0,1),vec3(0,0.6,0),vec3(0,1,0)];
let OBLIQUE_VIEW;
let FOURTH_VIEW_AXONOMETRIC = false;
let currentProjOrtho = true;
let mProjectionOrtho;
let mProjectionPerspective;
let currentView;
let matrixView;
let cannonEndMV;




function setup(shaders, tank_scene)
{
    let canvas = document.getElementById("gl-canvas");
    let aspect = canvas.width / canvas.height;

    gl = setupWebGL(canvas);

    let program = buildProgramFromSources(gl, shaders["shader.vert"], shaders["shader.frag"]);
    uColor = gl.getUniformLocation(program, "u_color");

    resize_canvas();
    window.addEventListener("resize", resize_canvas);

    mode = gl.TRIANGLES; 

    window.tank_scene = tank_scene;
    gameDisplay.classList.toggle("hidden");
    
    mProjectionOrtho = ortho(-SCALE*aspect,SCALE*aspect, -SCALE, SCALE,-3*SCALE,3*SCALE);
    mProjectionPerspective = perspective(60, aspect, SCALE/1000, SCALE *3);

    bunnyTranslation = calculateBunnyTranslation();

    gl.clearColor(0.3, 0.3, 0.5, 1.0);

    TORUS.init(gl);
    CYLINDER.init(gl);
    CUBE.init(gl);
    SPHERE.init(gl);
    BUNNY.init(gl);

    gl.enable(gl.DEPTH_TEST); // Enables Z-buffer depth test
    
    window.requestAnimationFrame(render);
   
    /* Key Commands Logic */ 
    document.onkeydown = function(event) {
        switch(event.key) {
            case 'h':
                keysContent.classList.toggle("hidden");
                break;
            case '0':
                multipleViews = !multipleViews;
                break;
            case '1':
                currentView = FRONT_VIEW;
                multipleViews = false;
                break;
            case '2':
                currentView = LEFT_VIEW;
                multipleViews = false;
                break;
            case '3':
                currentView = TOP_VIEW;
                multipleViews = false;
                break;   
            case '4':
                currentView = null; //meaning 4th_view
                multipleViews = false;
                break;
            case '8':
                FOURTH_VIEW_AXONOMETRIC = !FOURTH_VIEW_AXONOMETRIC;
                break;
            case '9':
                currentProjOrtho = !currentProjOrtho;
                break;
            case ' ':
                if(mode == gl.TRIANGLES)
                    mode = gl.LINES;
                else
                    mode = gl.TRIANGLES;
                break;
            case 'q':
                if(deslocation+DESLOCATION_DELTA<SQUARE_SCALE*SQUARE_NUMBER-2*DIST_BETWEEN_WHEELS) {
                    deslocation+=DESLOCATION_DELTA;
                }
                break;
            case 'e':
                if(-deslocation-DESLOCATION_DELTA<SQUARE_NUMBER*SQUARE_SCALE-2*DIST_BETWEEN_WHEELS) {
                    deslocation-=DESLOCATION_DELTA;
                }
                break;
            case 'w':
                if(cannonMovement < MAX_CANNON_MOVEMENT) {
                    cannonMovement += CANNON_MOVEMENT_DELTA;
                } 
                break;
            case 's':
                if(cannonMovement > MIN_CANNON_MOVEMENT) {
                    cannonMovement -= CANNON_MOVEMENT_DELTA;
                }
                break;
            case 'a':
                cannonRotation += CANNON_ROTATION_DELTA;
                break;
            case 'd':
                cannonRotation -= CANNON_ROTATION_DELTA;
                break;
            case 'z':
                tomatos.push([cannonEndMV, time]);
                break;
            case 'r':
                resetParams();
                break;
            case 'ArrowLeft':
                theta += 1;
                break;
            case 'ArrowRight':
                theta -= 1;
                break;
            case 'ArrowUp':
                if(FOURTH_VIEW_AXONOMETRIC)
                    gamma += 1;
                else if(l < maxL)
                    l += 0.1;
                break;
            case 'ArrowDown':
                if(FOURTH_VIEW_AXONOMETRIC)
                    gamma -= 1;
                else if(l > minL)
                    l -= 0.1;
                break;
            case '+':
                if(TANK_SCALE < MAX_TANK_SIZE && !gameModeOn)
                    TANK_SCALE += TANK_SCALE_RESIZER;
                resize_tank();
                break;
            case '-':
                if(TANK_SCALE > MIN_TANK_SIZE && !gameModeOn)
                    TANK_SCALE -= TANK_SCALE_RESIZER;
                resize_tank();
                break; 

        }
    }

    /* Handles Click On Start/End Game*/ 
    gameButton.addEventListener('click', () => {
        gameModeOn = !gameModeOn; 
        gameDisplay.classList.toggle("hidden");
        
        if (gameModeOn) {
            TANK_SCALE = 150;
            resize_tank();
            gameButton.textContent = 'End Game';
            gameButton.classList.remove('start-state');
            gameButton.classList.add('end-state'); 
        } else {
            gameButton.textContent = 'Start Game';
            gameButton.classList.remove('end-state');
            gameButton.classList.add('start-state');
            hits = 0;
        }
    });

    /* Wheel Logic */ 
    window.addEventListener("wheel", (event) => {
        if (event.deltaY < 0) 
            zoom_canvas('+');
        else 
            zoom_canvas('-');
    
    });

    function zoom_canvas(x){
        if(x == '+') {
            SCALE = SCALE/ZOOM_SCALE;
        }
        else {
            SCALE = SCALE*ZOOM_SCALE;
        }
        mProjectionOrtho = ortho(-SCALE*aspect,SCALE*aspect, -SCALE, SCALE,-3*SCALE,3*SCALE);
        mProjectionPerspective = perspective(60, aspect, SCALE/1000, SCALE * 3);
    }

    function resize_canvas(){
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        aspect = canvas.width / canvas.height;
        gl.viewport(0,0,canvas.width, canvas.height);
        mProjectionOrtho = ortho(-SCALE*aspect,SCALE*aspect, -SCALE, SCALE,-3*SCALE,3*SCALE);
        mProjectionPerspective = perspective(60, aspect, SCALE/1000, SCALE * 3);   
    }
    

    function uploadModelView(){
        gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_model_view"), false, flatten(modelView()));
    }

    function updateObliqueView(){
        OBLIQUE_VIEW = [vec4(1,0, -l*Math.cos(theta*Math.PI/180), 0), 
                      vec4(0,1,-l*Math.sin(theta*Math.PI/180),0), 
                      vec4(0,0,1,0), 
                      vec4(0,0,0,1)];
    }

    updateObliqueView();

    function resize_tank(){
        WHEEL_SCALE = TANK_SCALE; 
        SCREW_SCALE = WHEEL_SCALE/18.75;
        SCREW_HEIGHT = WHEEL_SCALE * 1.07;
        UP_COVER_LENGTH = WHEEL_SCALE*5.66;
        UP_COVER_HEIGHT = WHEEL_SCALE*0.74;
        UP_COVER_WIDT =  WHEEL_SCALE*1.03;
        DOWN_COVER_LENGTH_P1 = WHEEL_SCALE*5.33;
        DOWN_COVER_LENGTH_P2 = DOWN_COVER_LENGTH_P1/10;
        DOWN_COVER_HEIGHT = WHEEL_SCALE/15;
        DIST_BETWEEN_WHEELS = WHEEL_SCALE*1.02;
        BOTTOM_WIDTH = WHEEL_SCALE*2.3;
        BOTTOM_LENGTH = DIST_BETWEEN_WHEELS*4.5;  
        BOTTOM_HEIGHT = WHEEL_SCALE*1.1;
        BACK_LENGTH = BOTTOM_HEIGHT*1.3
        EXHAUST_HEIGHT = WHEEL_SCALE;
        EXHAUST_LENGTH = EXHAUST_HEIGHT*0.233; 
        COVER_LENGTH = DIST_BETWEEN_WHEELS*3;  
        COVER_HEIGHT = WHEEL_SCALE/4;
        BOTTOM_FLOOR_HEIGHT = WHEEL_SCALE*0.56;
        COVER_FLOOR_HEIGHT = BOTTOM_FLOOR_HEIGHT*2.2;
        PIPE_SCALE = WHEEL_SCALE;
        PIPESTART_HEIGHT = PIPE_SCALE*1.333;
        PIPESTART_WIDTH = PIPE_SCALE/3;
        PIPEMIDDLE_WIDTH = PIPE_SCALE/5;
        PIPEMIDDLE_HEIGHT = PIPE_SCALE*4;
        PIPEJOINT_WIDTH = PIPEMIDDLE_WIDTH *1.3;
        PIPEJOINT_HEIGHT = PIPEMIDDLE_HEIGHT/2;
        PIPEEND_HEIGHT = PIPE_SCALE;
        PIPE_OFFSET = PIPESTART_HEIGHT*2;
        PIPEJOINT_OFFSET = PIPESTART_HEIGHT/5;
        PIPEEND_OFFSET = PIPESTART_HEIGHT*3.2;
        CANNONBASE_LENGTH =  PIPE_SCALE*2.68;
        CANNONBASE_HEIGHT = PIPE_SCALE/4;  
        CANNONBASE_WIDTH = CANNONBASE_LENGTH/2.41;
        CANNONBASE_WIDTH_EXTRA =  PIPE_SCALE/10;
        CANNON_TOPBASE_LENGTH = PIPE_SCALE*(7/3);
        CANNON_TOPBASE_HEIGHT = PIPE_SCALE*(5/3);
        CANNON_TOPBASE_WIDTH = PIPE_SCALE*2;
        CANNON_TOPBASE_WIDTH_EXTRA =  PIPE_SCALE*(2/3);
        CANNON_TOPBASE_HEIGHT_EXTRA =  PIPE_SCALE*(1/3);
        CANNONBASE_FLOOR_HEIGHT = COVER_FLOOR_HEIGHT+COVER_HEIGHT/2+CANNONBASE_HEIGHT/2;
        CANNON_FULLPIPE_BASE_HEIGHT = (COVER_HEIGHT + CANNONBASE_FLOOR_HEIGHT/1.2)*0.4;
        CANNON_FULLPIPE_OFFSET = -PIPE_SCALE;
        TOMATO_SCALE = TANK_SCALE/6;
    }
    
    resize_tank();

    function resetParams(){
        mode = gl.TRIANGLES;
        deslocation = 0;
        cannonRotation = 0;
        cannonMovement = 0;
        tomatos = [];
        FOURTH_VIEW_AXONOMETRIC = false;
        currentView = null;
        TANK_SCALE = 150;
        resize_tank();
        multipleViews = false;
        gamma = 60;
        theta = 50;
        l = 0.3;
        currentProjOrtho = true;
        gameModeOn = false;
        SCALE = 1650;
        zoom_canvas('+');
    }

    /* Component for the Floor */
    function drawSquare() {
        multScale([SQUARE_SCALE, SQUARE_HEIGHT, SQUARE_SCALE]);
        uploadModelView();
        CUBE.draw(gl, program, mode);
    }

    /* This function handles the drawwinng of the floor */
    function drawFloor() {              
        let l = -SQUARE_NUMBER;
        gl.uniform3fv(uColor, COLOR_LIGTH_SQUARE);
        for(let i = -SQUARE_NUMBER; i <= SQUARE_NUMBER; i++) {
            l= ((i+l)% 2 == 0) ? l : l+1; //Ensures l is even 
            for(l; l <= SQUARE_NUMBER; l=l+2) {  //l=l+2 skips the dark mosiac 
                pushMatrix();
                    multTranslation([i*SQUARE_SCALE, -SQUARE_HEIGHT/2, l*SQUARE_SCALE]);
                    drawSquare();
                popMatrix();
            }
            l= -SQUARE_NUMBER;
        }
        gl.uniform3fv(uColor, COLOR_DARK_SQUARE);
        for(let i = -SQUARE_NUMBER; i <= SQUARE_NUMBER; i++) {
            l= ((i+l)% 2 != 0) ? l : l+1; //Ensures l is odd 
            for(l; l <= SQUARE_NUMBER; l=l+2) { //l=l+2 skips the ligth mosiac
                pushMatrix();
                    multTranslation([i*SQUARE_SCALE, -SQUARE_HEIGHT/2, l*SQUARE_SCALE]);
                    drawSquare();
                popMatrix();
            }
            l= -SQUARE_NUMBER;
        }    
    }

    
    function drawTomato() {
        multScale([TOMATO_SCALE, TOMATO_SCALE, TOMATO_SCALE]);
        uploadModelView();
        SPHERE.draw(gl, program, mode);
    }
    
    /* This function is responsible for the updated trajectory of all Tomatos*/
    function drawAllTomatos() {
        gl.uniform3fv(uColor, vec3(0.8,0,0));
        let tomato;
        for(let i = 0; i < tomatos.length; i++) {
            pushMatrix();
                let difftime = (time-tomatos[i][1]);
                tomato = tomatos[i][0];
                let m = mult(inverse(matrixView), tomato);

                //x = x0 + v0t + (a/2)*t^2
                let x0 = mult(m, vec4(0,0,0,1));
                let v0 = mult(m, vec4(0,10,0,0));
                let v0t = scale(difftime, v0);
                let at2 = scale(difftime*difftime/2*9.8*GRAVITY_ADJUSTMENT, A);
                let x = add(x0,add(v0t, at2));

                if(x[1] > TOMATO_SCALE/4) {
                    multTranslation([x[0],x[1],x[2]]);
                    drawTomato();
                    if(gameModeOn)
                        verifyColision(x);
                } else {
                    tomatos.splice(i, 1); 
                }
            popMatrix();
        }
    }

    /* Bunny in Game */
    function drawTarget(){
        gl.uniform3fv(uColor, vec3(0.5,0.5,0.5));
        multScale([TANK_SCALE*2, TANK_SCALE*2, TANK_SCALE*2]);
        uploadModelView();
        BUNNY.draw(gl, program, mode);
    }

    /* This function calculates the next position of the bunny */
    function calculateBunnyTranslation(){
        gl.uniform3fv(uColor, vec3(0.5,0.5,0.5));
        let a = 2* Math.PI * Math.random();
        let x = TANK_SCALE*15*Math.cos(a);
        let z = TANK_SCALE*15*Math.sin(a);
        return[x, TANK_SCALE,z];
    }

    /** 
     * This function checks if a Tomato hit the bunny in game 
     * @param {string} tomatoMatrix - The matrix with the Tomato's position in real time
    */
    function verifyColision(tomatoMatrix){
        const mModel = mult(inverse(matrixView), bunnyMV);
        let coordinates = mult(inverse(mModel), tomatoMatrix);
        let distance = Math.pow(coordinates[0],2) + Math.pow(coordinates[1],2) + Math.pow(coordinates[2],2);
        if(distance < 1){
            hits += 1;
            bunnyTranslation = calculateBunnyTranslation();
        }
    }

   /**
    * Function that iterates the scene graph (JSON)
    * and returns the first node found with the corresponding 'name'.
    * @param {string} name - The value of the "of" field (the name of the model to search for).
    * @param {object} currentNode - The current node in the recursion (starts at the scene's root node).
     */
    function findNodeByName(name, currentNode) {
        //found
        if (currentNode.name == name) {
            return currentNode;
        }

        //keep searching
        if (currentNode.children) {
            for (const child of currentNode.children) {
              const found = findNodeByName(name, child);
               if (found) { //not null
                    return found; 
                }
            }
        }
    
        //not found
        return null;
    }

    /**
    * Function that applays the transfomations to the tank parts.
    * @param {string} transforms- The array with the transforms to apply.
     */
    function applyTransformations(transforms) {
        for (let t of transforms) {
            // Ensures it is an array
            let values = Array.isArray(t.value) ? t.value : [t.value];
        
            let resolvedValues = values.map(v => {
                if (typeof v == 'string') {
                    return eval(v); 
                }
                return v;
            });

            switch (t.type) {
                case "translate":
                    multTranslation(resolvedValues);
                    break;
                case "rotateX":
                    multRotationX(resolvedValues[0]);
                    break;
                case "rotateY":
                    multRotationY(resolvedValues[0]);
                    break;
                case "rotateZ":
                    multRotationZ(resolvedValues[0]);
                    break;
                case "scale":
                    multScale(resolvedValues);
                    break;
            }
        }
    }

    /**
    * Function draws a node and all his children (nodes).
    * @param {string} node- The startting node (root).
     */
    function drawNode(node) {
        if (node.transform) {
            pushMatrix();
            applyTransformations(node.transform);
        }

        if (node.type == "geometry") {
            gl.uniform3fv(uColor, node.color);
            gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_model_view"), false, flatten(modelView()));
        
            switch(node.shape) {
                case "CUBE": CUBE.draw(gl, program, mode); break;
                case "CYLINDER": CYLINDER.draw(gl, program, mode); break;
                case "SPHERE": SPHERE.draw(gl, program, mode); break;
                case "TORUS": TORUS.draw(gl, program, mode); break;
            }

            // Saves mv for the tomatos
            if (node.name == "PipeEnd") 
                cannonEndMV =  modelView();
        
        
        }else if (node.type == "instance") 
            drawNode(findNodeByName(node.of, window.tank_scene)); 
        
        if (node.children) {
            for (let child of node.children) {
                drawNode(child);
            }
        }

        if (node.transform) 
            popMatrix();
    }

    /** Draws the whole scene */
    function drawScene() {
        pushMatrix();
            drawFloor();
        popMatrix();
        pushMatrix();
            drawNode(window.tank_scene);
        popMatrix();
        pushMatrix();
            drawAllTomatos();
        popMatrix();
        if(gameModeOn){
            multTranslation(bunnyTranslation);
            drawTarget();
            bunnyMV = modelView();
        }
           
    }
    
    
    function render(){
        time += TIME_DELTA;

        window.requestAnimationFrame(render);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);

        updateObliqueView();
        hitsDisplay.textContent = hits;

        let prspV = 1;
        let currentProj = mProjectionOrtho;
        if(!currentProjOrtho){
            currentProj = mProjectionPerspective;
            prspV = SCALE;
        }
            
        
        if(multipleViews){
            const w = gl.canvas.width/2;
            const h = gl.canvas.height/2;

            //FRONT VIEW
            gl.viewport(0, h, w, h);
            gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(currentProj));
            loadMatrix(lookAt(scale(prspV,FRONT_VIEW[0]), FRONT_VIEW[1], scale(prspV,FRONT_VIEW[2])));
            drawScene();

            //TOP VIEW
            gl.viewport(w, h, w, h);
            gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(currentProj));
            loadMatrix(lookAt(scale(prspV,TOP_VIEW[0]), TOP_VIEW[1], scale(prspV,TOP_VIEW[2])));
            drawScene();

            //SIDE VIEW
            gl.viewport(0, 0, w, h);
            gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(currentProj));
            loadMatrix(lookAt(scale(prspV,LEFT_VIEW[0]), LEFT_VIEW[1], scale(prspV,LEFT_VIEW[2])));
            drawScene();

            //4TH VIEW
            gl.viewport(w, 0, w, h);
            gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(mProjectionOrtho));
            if(FOURTH_VIEW_AXONOMETRIC){
                matrixView = mult(lookAt(AXONOMETRIC_VIEW[0], AXONOMETRIC_VIEW[1], AXONOMETRIC_VIEW[2]), mult(rotateX(gamma), rotateY(theta)));
                loadMatrix(matrixView); 
            }else{
                matrixView = OBLIQUE_VIEW; 
                loadMatrix(matrixView); 
            }
            drawScene();

        }else{
            gl.viewport(0, 0, canvas.width, canvas.height);

            if(currentView == null){
                gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(mProjectionOrtho));
                if(FOURTH_VIEW_AXONOMETRIC){
                    matrixView = mult(lookAt(AXONOMETRIC_VIEW[0], AXONOMETRIC_VIEW[1], AXONOMETRIC_VIEW[2]), mult(rotateX(gamma), rotateY(theta)));
                    loadMatrix(matrixView); 
                }else {
                    matrixView = OBLIQUE_VIEW;
                    loadMatrix(matrixView);  
                }

            }else{
                gl.uniformMatrix4fv(gl.getUniformLocation(program, "u_projection"), false, flatten(currentProj));
                matrixView = lookAt(scale(prspV,currentView[0]), currentView[1], scale(prspV,currentView[2]));
                loadMatrix(matrixView); 
            }  
            
            drawScene();

        }
    }
}
const urls = ["shader.vert", "shader.frag"];
Promise.all([loadShadersFromURLS(urls), loadJSONFile("tank_scene.json")]).then(([shaders, tank_scene]) => setup(shaders, tank_scene));
