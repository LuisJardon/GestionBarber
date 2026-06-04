package com.gestionbarber.app.activities;

import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.gestionbarber.app.R;
import com.gestionbarber.app.adapters.CalendarioAdapter;
import com.gestionbarber.app.adapters.ReservasAdapter;
import com.gestionbarber.app.databinding.ActivityMainBinding;
import com.gestionbarber.app.models.EstadoRequest;
import com.gestionbarber.app.models.Reserva;
import com.gestionbarber.app.models.Stats;
import com.gestionbarber.app.network.ApiService;
import com.gestionbarber.app.network.RetrofitClient;
import com.gestionbarber.app.utils.SessionManager;

import java.text.SimpleDateFormat;
import java.util.*;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends AppCompatActivity
        implements ReservasAdapter.OnReservaActionListener {

    private ActivityMainBinding b;
    private SessionManager session;
    private ApiService api;
    private ReservasAdapter adapter;
    private CalendarioAdapter calendarioAdapter;
    private String filtroActual   = null;
    private String filtroEmpleado = null; // null = todas

    // Calendario
    private Calendar calMes = Calendar.getInstance();
    private List<Reserva> todasReservas = new ArrayList<>();
    private String fechaSeleccionada = null;

    private Button[] chipButtons;
    private String[] chipEstados;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        b       = ActivityMainBinding.inflate(getLayoutInflater());
        session = new SessionManager(this);
        api     = RetrofitClient.getApiService();
        setContentView(b.getRoot());

        setupRecyclerViews();
        setupBottomNav();
        setupChips();
        setupFiltroEmpleados();
        setupSwipeRefresh();
        setupPerfil();
        setupCalendarioNav();

        showTab("inicio");
        loadStats();
        loadReservas(null);
    }

    // ── RecyclerViews ─────────────────────────────────────────
    private void setupRecyclerViews() {
        // Lista de reservas (tab reservas + inicio próximas)
        adapter = new ReservasAdapter(new ArrayList<>(), this);
        b.rvReservas.setLayoutManager(new LinearLayoutManager(this));
        b.rvReservas.setAdapter(adapter);

        // Próximas citas en tab inicio
        ReservasAdapter adapterInicio = new ReservasAdapter(new ArrayList<>(), this);
        b.rvCalendario.setLayoutManager(new LinearLayoutManager(this));
        b.rvCalendario.setAdapter(adapterInicio);

        // Grid calendario 7 columnas
        b.rvCalendarioGrid.setLayoutManager(new GridLayoutManager(this, 7));
    }

    // ── Bottom Nav ────────────────────────────────────────────
    private void setupBottomNav() {
        b.btnNavInicio.setOnClickListener(v -> {
            showTab("inicio"); loadStats(); loadReservas(null);
        });
        b.btnNavReservas.setOnClickListener(v -> {
            showTab("reservas"); actualizarCalendario();
        });
        b.btnNavPerfil.setOnClickListener(v -> showTab("perfil"));
    }

    private void showTab(String tab) {
        b.tabInicio.setVisibility(  "inicio".equals(tab)   ? View.VISIBLE : View.GONE);
        b.tabReservas.setVisibility("reservas".equals(tab) ? View.VISIBLE : View.GONE);
        b.tabPerfil.setVisibility(  "perfil".equals(tab)   ? View.VISIBLE : View.GONE);
        updateNavIcons(tab);
    }

    private void updateNavIcons(String activeTab) {
        int gold = Color.parseColor("#C9A84C");
        int muted = Color.parseColor("#888888");

        // Tijeras - Inicio
        b.icNavInicio.setColorFilter("inicio".equals(activeTab) ? gold : muted);
        b.lblNavInicio.setTextColor("inicio".equals(activeTab) ? gold : muted);

        // Maquinilla - Agenda
        b.icNavAgenda.setColorFilter("reservas".equals(activeTab) ? gold : muted);
        b.lblNavAgenda.setTextColor("reservas".equals(activeTab) ? gold : muted);

        // Peine - Perfil
        b.icNavPerfil.setColorFilter("perfil".equals(activeTab) ? gold : muted);
        b.lblNavPerfil.setTextColor("perfil".equals(activeTab) ? gold : muted);
    }

    // ── Navegación mes ────────────────────────────────────────
    private void setupCalendarioNav() {
        b.btnMesAnterior.setOnClickListener(v -> {
            calMes.add(Calendar.MONTH, -1);
            actualizarCalendario();
        });
        b.btnMesSiguiente.setOnClickListener(v -> {
            calMes.add(Calendar.MONTH, 1);
            actualizarCalendario();
        });
        actualizarCalendario();
    }

    private void actualizarCalendario() {
        // Título del mes
        SimpleDateFormat sdfMes = new SimpleDateFormat("MMMM yyyy", new Locale("es","ES"));
        String titulo = sdfMes.format(calMes.getTime());
        b.tvMesActual.setText(titulo.substring(0,1).toUpperCase() + titulo.substring(1));

        // Año y mes para filtrar reservas
        int anio  = calMes.get(Calendar.YEAR);
        int mes   = calMes.get(Calendar.MONTH) + 1;
        String mesStr = String.format(Locale.US, "%04d-%02d", anio, mes);

        // Construir grid de días
        Calendar c = (Calendar) calMes.clone();
        c.set(Calendar.DAY_OF_MONTH, 1);
        int primerDia = c.get(Calendar.DAY_OF_WEEK);
        int offset    = (primerDia == Calendar.SUNDAY) ? 6 : primerDia - Calendar.MONDAY;
        int diasEnMes = c.getActualMaximum(Calendar.DAY_OF_MONTH);

        Calendar hoy = Calendar.getInstance();
        String hoyDia = (calMes.get(Calendar.YEAR) == hoy.get(Calendar.YEAR) &&
                         calMes.get(Calendar.MONTH) == hoy.get(Calendar.MONTH))
                        ? String.valueOf(hoy.get(Calendar.DAY_OF_MONTH)) : "";

        List<String> dias = new ArrayList<>();
        List<List<Reserva>> reservasPorDia = new ArrayList<>();
        for (int i = 0; i < offset; i++) { dias.add(""); reservasPorDia.add(new ArrayList<>()); }

        for (int d = 1; d <= diasEnMes; d++) {
            dias.add(String.valueOf(d));
            String fechaDia = String.format(Locale.US, "%s-%02d", mesStr, d);
            List<Reserva> del_dia = new ArrayList<>();
            for (Reserva r : todasReservas) {
                if (r.fecha != null && r.fecha.startsWith(fechaDia)) del_dia.add(r);
            }
            reservasPorDia.add(del_dia);
        }

        calendarioAdapter = new CalendarioAdapter(this, dias, reservasPorDia, hoyDia,
            (dia, reservas) -> {
                String fecha = String.format(Locale.US, "%s-%02d", mesStr, Integer.parseInt(dia));
                fechaSeleccionada = fecha;
                try {
                    Date d2 = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(fecha);
                    SimpleDateFormat sdfLeg = new SimpleDateFormat("EEEE d 'de' MMMM", new Locale("es","ES"));
                    String leg = sdfLeg.format(d2);
                    b.tvFechaSeleccionada.setText(leg.substring(0,1).toUpperCase() + leg.substring(1)
                            + " · " + reservas.size() + " cita(s)");
                } catch (Exception e) {
                    b.tvFechaSeleccionada.setText(fecha + " · " + reservas.size() + " cita(s)");
                }
                adapter.setData(reservas);
                b.tvEmptyReservas.setVisibility(reservas.isEmpty() ? View.VISIBLE : View.GONE);
            });
        b.rvCalendarioGrid.setAdapter(calendarioAdapter);

        // Filtrar lista por mes + estado + empleado
        fechaSeleccionada = null;
        b.tvFechaSeleccionada.setText("");
        List<Reserva> delMes = new ArrayList<>();
        for (Reserva r : todasReservas) {
            if (r.fecha == null || !r.fecha.startsWith(mesStr)) continue;
            if (filtroActual != null && !filtroActual.equals(r.estado)) continue;
            if (filtroEmpleado != null && (r.empleadoNombre == null ||
                    !r.empleadoNombre.toLowerCase().contains(filtroEmpleado))) continue;
            delMes.add(r);
        }
        adapter.setData(delMes);
        b.tvEmptyReservas.setVisibility(delMes.isEmpty() ? View.VISIBLE : View.GONE);
    }

    // ── Filtro empleado ───────────────────────────────────────
    private void setupFiltroEmpleados() {
        b.llFiltroTodas.setOnClickListener(v  -> setFiltroEmpleado(null));
        b.llFiltroCarlos.setOnClickListener(v -> setFiltroEmpleado("carlos"));
        b.llFiltroSofia.setOnClickListener(v  -> setFiltroEmpleado("sofia"));
        actualizarSeleccionEmpleado();
    }

    private void setFiltroEmpleado(String empleado) {
        filtroEmpleado = empleado;
        actualizarSeleccionEmpleado();
        actualizarCalendario();
    }

    private void actualizarSeleccionEmpleado() {
        int gold  = Color.parseColor("#D4AF37");
        int morad = Color.parseColor("#818cf8");
        int muted = Color.parseColor("#888888");

        // Todas: borde dorado si activo, gris si no
        b.ivTodas.setBackgroundResource(filtroEmpleado == null
                ? R.drawable.circle_gold : R.drawable.circle_emp);
        b.ivTodas.setTextColor(filtroEmpleado == null
                ? Color.parseColor("#121212") : muted);

        // Carlos: borde dorado brillante si activo
        b.ivCarlos.setBorderColor(
                "carlos".equals(filtroEmpleado) ? gold : Color.parseColor("#333333"));
        b.tvNombreCarlos.setTextColor(
                "carlos".equals(filtroEmpleado) ? gold : muted);

        // Sofia: borde morado brillante si activo
        b.ivSofia.setBorderColor(
                "sofia".equals(filtroEmpleado) ? morad : Color.parseColor("#333333"));
        b.tvNombreSofia.setTextColor(
                "sofia".equals(filtroEmpleado) ? morad : muted);
    }

    // ── Chips filtro ──────────────────────────────────────────
    private void setupChips() {
        chipButtons = new Button[]{ b.btnFiltroTodos, b.btnFiltroPendiente,
                b.btnFiltroConfirmada, b.btnFiltroRealizada, b.btnFiltroCancelada };
        chipEstados = new String[]{ null, "pendiente", "confirmada", "realizada", "cancelada" };
        for (int i = 0; i < chipButtons.length; i++) {
            final int idx = i;
            chipButtons[i].setOnClickListener(v -> applyFiltro(idx));
        }
        highlightChip(0);
    }

    private void applyFiltro(int idx) {
        filtroActual = chipEstados[idx];
        highlightChip(idx);
        List<Reserva> filtradas = new ArrayList<>();
        for (Reserva r : todasReservas) {
            if (filtroActual != null && !filtroActual.equals(r.estado)) continue;
            if (fechaSeleccionada != null && (r.fecha == null || !r.fecha.startsWith(fechaSeleccionada))) continue;
            if (filtroEmpleado != null && (r.empleadoNombre == null ||
                    !r.empleadoNombre.toLowerCase().contains(filtroEmpleado))) continue;
            filtradas.add(r);
        }
        adapter.setData(filtradas);
        b.tvEmptyReservas.setVisibility(filtradas.isEmpty() ? View.VISIBLE : View.GONE);
    }

    private void highlightChip(int activeIdx) {
        for (int i = 0; i < chipButtons.length; i++) {
            if (i == activeIdx) {
                chipButtons[i].setBackgroundResource(R.drawable.btn_gold_small);
                chipButtons[i].setTextColor(Color.parseColor("#121212"));
            } else {
                chipButtons[i].setBackgroundResource(R.drawable.chip_inactive);
                chipButtons[i].setTextColor(Color.parseColor("#A0A0A0"));
            }
        }
    }

    // ── SwipeRefresh ──────────────────────────────────────────
    private void setupSwipeRefresh() {
        b.swipeRefresh.setColorSchemeColors(getColor(R.color.gold));
        b.swipeRefresh.setOnRefreshListener(() -> { loadStats(); loadReservas(null); });
    }

    // ── Perfil ────────────────────────────────────────────────
    private void setupPerfil() {
        b.tvPerfilNombre.setText(session.getNombre());
        b.tvPerfilEmail.setText(session.getEmail());
        String inicial = session.getNombre().isEmpty()
                ? "A" : String.valueOf(session.getNombre().charAt(0)).toUpperCase();
        b.tvPerfilAvatar.setText(inicial);
        b.btnLogout.setOnClickListener(v -> new AlertDialog.Builder(this)
                .setTitle("Cerrar sesión")
                .setMessage("¿Seguro que quieres salir?")
                .setPositiveButton("Salir",    (d, w) -> doLogout())
                .setNegativeButton("Cancelar", null)
                .show());
    }

    private void doLogout() {
        session.clearSession();
        startActivity(new Intent(this, LoginActivity.class));
        finish();
    }

    // ── Stats ─────────────────────────────────────────────────
    private void loadStats() {
        api.getStats(session.getBearerToken()).enqueue(new Callback<Stats>() {
            @Override public void onResponse(Call<Stats> call, Response<Stats> resp) {
                if (!resp.isSuccessful() || resp.body() == null) return;
                Stats s = resp.body();
                b.tvStatTotal.setText(String.valueOf(s.total));
                b.tvStatPendientes.setText(String.valueOf(s.pendientes));
                b.tvStatConfirmadas.setText(String.valueOf(s.confirmadas));
                b.tvStatRealizadas.setText(String.valueOf(s.realizadas));
            }
            @Override public void onFailure(Call<Stats> call, Throwable t) {}
        });
    }

    // ── Reservas ──────────────────────────────────────────────
    private void loadReservas(String estado) {
        b.progressReservas.setVisibility(View.VISIBLE);
        b.tvEmptyReservas.setVisibility(View.GONE);

        api.getReservas(session.getBearerToken(), null).enqueue(new Callback<List<Reserva>>() {
            @Override public void onResponse(Call<List<Reserva>> call, Response<List<Reserva>> resp) {
                b.progressReservas.setVisibility(View.GONE);
                b.swipeRefresh.setRefreshing(false);
                if (!resp.isSuccessful() || resp.body() == null) return;

                todasReservas = resp.body();

                // Tab inicio: próximas 5 citas
                List<Reserva> proximas = getProximas(5);
                ((ReservasAdapter) b.rvCalendario.getAdapter()).setData(proximas);
                b.progressInicio.setVisibility(View.GONE);
                b.tvEmptyInicio.setVisibility(proximas.isEmpty() ? View.VISIBLE : View.GONE);
                b.tvResumenReservas.setText(todasReservas.size() + " reserva(s) en total");

                // Actualizar calendario
                actualizarCalendario();

                // Lista filtrada
                List<Reserva> filtradas = new ArrayList<>();
                for (Reserva r : todasReservas) {
                    if (filtroActual == null || filtroActual.equals(r.estado)) filtradas.add(r);
                }
                adapter.setData(filtradas);
                b.tvEmptyReservas.setVisibility(filtradas.isEmpty() ? View.VISIBLE : View.GONE);
            }
            @Override public void onFailure(Call<List<Reserva>> call, Throwable t) {
                b.progressReservas.setVisibility(View.GONE);
                b.swipeRefresh.setRefreshing(false);
                b.progressInicio.setVisibility(View.GONE);
                Toast.makeText(MainActivity.this, "Error de conexión", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private List<Reserva> getProximas(int max) {
        String hoy = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        List<Reserva> proximas = new ArrayList<>();
        for (Reserva r : todasReservas) {
            if (r.fecha != null && r.fecha.compareTo(hoy) >= 0
                    && !"cancelada".equals(r.estado) && !"realizada".equals(r.estado)) {
                proximas.add(r);
                if (proximas.size() >= max) break;
            }
        }
        return proximas;
    }

    // ── Adapter callback ──────────────────────────────────────
    @Override
    public void onCambiarEstado(Reserva reserva, String nuevoEstado) {
        api.updateEstado(session.getBearerToken(), reserva.idReserva,
                new EstadoRequest(nuevoEstado)).enqueue(new Callback<Reserva>() {
            @Override public void onResponse(Call<Reserva> call, Response<Reserva> resp) {
                if (!resp.isSuccessful()) return;
                Toast.makeText(MainActivity.this,
                    "Reserva #" + reserva.idReserva + " → " + nuevoEstado, Toast.LENGTH_SHORT).show();
                loadReservas(null);
                loadStats();
            }
            @Override public void onFailure(Call<Reserva> call, Throwable t) {
                Toast.makeText(MainActivity.this, "Error al actualizar", Toast.LENGTH_SHORT).show();
            }
        });
    }
}
