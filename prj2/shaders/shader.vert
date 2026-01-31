#version 300 es

uniform mat4 u_model_view;
uniform mat4 u_projection;
uniform vec3 u_color;

in vec4 a_position;
in vec3 a_normal;

out vec3 v_normal;

void main() {
    gl_Position = u_projection * u_model_view * a_position;
    v_normal = u_color + (a_normal*0.1); //extra sombra :)
}