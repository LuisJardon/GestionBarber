package com.gestionbarber.app.models;

import com.google.gson.annotations.SerializedName;

public class Stats {
    @SerializedName("total")
    public int total;
    @SerializedName("pendientes")
    public int pendientes;
    @SerializedName("confirmadas")
    public int confirmadas;
    @SerializedName("realizadas")
    public int realizadas;
    @SerializedName("canceladas")
    public int canceladas;
    @SerializedName("clientes")
    public int clientes;
}
