package com.gestionbarber.app.network;

import com.gestionbarber.app.models.EstadoRequest;
import com.gestionbarber.app.models.LoginResponse;
import com.gestionbarber.app.models.Reserva;
import com.gestionbarber.app.models.Stats;
import com.gestionbarber.app.models.Usuario;

import java.util.List;
import java.util.Map;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.FieldMap;
import retrofit2.http.FormUrlEncoded;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.PATCH;
import retrofit2.http.POST;
import retrofit2.http.Path;
import retrofit2.http.Query;

public interface ApiService {

    // ── Auth ──────────────────────────────────────────────────
    @FormUrlEncoded
    @POST("auth/login")
    Call<LoginResponse> login(@FieldMap Map<String, String> fields);

    @GET("auth/me")
    Call<Usuario> getMe(@Header("Authorization") String token);

    // ── Admin ─────────────────────────────────────────────────
    @GET("admin/stats")
    Call<Stats> getStats(@Header("Authorization") String token);

    @GET("admin/reservas")
    Call<List<Reserva>> getReservas(
            @Header("Authorization") String token,
            @Query("estado") String estado
    );

    @PATCH("admin/reservas/{id}")
    Call<Reserva> updateEstado(
            @Header("Authorization") String token,
            @Path("id") int id,
            @Body EstadoRequest body
    );
}
