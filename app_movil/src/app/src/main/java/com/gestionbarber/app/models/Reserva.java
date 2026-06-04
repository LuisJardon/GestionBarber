package com.gestionbarber.app.models;

import com.google.gson.annotations.SerializedName;

public class Reserva {
    @SerializedName("idreserva")
    public int idReserva;
    @SerializedName("cliente_nombre")
    public String clienteNombre;
    @SerializedName("cliente_email")
    public String clienteEmail;
    @SerializedName("cliente_tel")
    public String clienteTel;
    @SerializedName("empleado_nombre")
    public String empleadoNombre;
    @SerializedName("fecha")
    public String fecha;
    @SerializedName("horainicio")
    public String horaInicio;
    @SerializedName("horafin")
    public String horaFin;
    @SerializedName("estado")
    public String estado;
    @SerializedName("servicios")
    public String servicios;
    @SerializedName("total")
    public double total;
}
