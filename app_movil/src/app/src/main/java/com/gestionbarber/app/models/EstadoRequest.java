package com.gestionbarber.app.models;

import com.google.gson.annotations.SerializedName;

public class EstadoRequest {
    @SerializedName("estado")
    public String estado;

    public EstadoRequest(String estado) {
        this.estado = estado;
    }
}
