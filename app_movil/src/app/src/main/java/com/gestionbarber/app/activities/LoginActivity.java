package com.gestionbarber.app.activities;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.gestionbarber.app.databinding.ActivityLoginBinding;
import com.gestionbarber.app.models.LoginResponse;
import com.gestionbarber.app.models.Usuario;
import com.gestionbarber.app.network.ApiService;
import com.gestionbarber.app.network.RetrofitClient;
import com.gestionbarber.app.utils.SessionManager;

import java.util.HashMap;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {

    private ActivityLoginBinding binding;
    private SessionManager session;
    private ApiService api;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityLoginBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        session = new SessionManager(this);
        api     = RetrofitClient.getApiService();

        // Si ya hay sesión activa, ir directamente al main
        if (session.isLoggedIn() && session.isAdmin()) {
            goToMain();
            return;
        }

        binding.btnLogin.setOnClickListener(v -> doLogin());
    }

    private void doLogin() {
        String email = binding.etEmail.getText().toString().trim();
        String pass  = binding.etPassword.getText().toString();

        if (email.isEmpty() || pass.isEmpty()) {
            showError("Rellena email y contraseña");
            return;
        }

        setLoading(true);

        Map<String, String> fields = new HashMap<>();
        fields.put("username", email);
        fields.put("password", pass);

        api.login(fields).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> resp) {
                if (resp.isSuccessful() && resp.body() != null) {
                    fetchUser(resp.body().accessToken);
                } else {
                    setLoading(false);
                    showError("Credenciales incorrectas");
                }
            }
            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                setLoading(false);
                showError("No se puede conectar al servidor.\nVerifica que el backend está activo.");
            }
        });
    }

    private void fetchUser(String token) {
        api.getMe("Bearer " + token).enqueue(new Callback<Usuario>() {
            @Override
            public void onResponse(Call<Usuario> call, Response<Usuario> resp) {
                setLoading(false);
                if (resp.isSuccessful() && resp.body() != null) {
                    Usuario u = resp.body();
                    if (!"admin".equals(u.rol)) {
                        showError("Acceso solo para administradores");
                        return;
                    }
                    session.saveSession(token, u.nombre, u.email, u.rol);
                    goToMain();
                } else {
                    showError("Error al obtener datos de usuario");
                }
            }
            @Override
            public void onFailure(Call<Usuario> call, Throwable t) {
                setLoading(false);
                showError("Error de conexión");
            }
        });
    }

    private void goToMain() {
        startActivity(new Intent(this, MainActivity.class));
        finish();
    }

    private void showError(String msg) {
        binding.tvError.setText(msg);
        binding.tvError.setVisibility(View.VISIBLE);
    }

    private void setLoading(boolean loading) {
        binding.btnLogin.setEnabled(!loading);
        binding.btnLogin.setText(loading ? "Entrando..." : "Entrar");
        binding.progressBar.setVisibility(loading ? View.VISIBLE : View.GONE);
        binding.tvError.setVisibility(View.GONE);
    }
}
