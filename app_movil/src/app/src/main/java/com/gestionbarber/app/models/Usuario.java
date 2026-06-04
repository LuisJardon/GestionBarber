package com.gestionbarber.app.models;

import com.google.gson.annotations.SerializedName;

public class Usuario {
    @SerializedName("idusuario")
    public int idUsuario;
    @SerializedName("nombre")
    public String nombre;
    @SerializedName("apellidos")
    public String apellidos;
    @SerializedName("email")
    public String email;
    @SerializedName("telefono")
    public String telefono;
    @SerializedName("rol")
    public String rol;
    @SerializedName("activo")
    public boolean activo;
}
