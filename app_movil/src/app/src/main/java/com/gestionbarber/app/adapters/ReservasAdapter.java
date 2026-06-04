package com.gestionbarber.app.adapters;

import android.app.AlertDialog;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.gestionbarber.app.R;
import com.gestionbarber.app.models.Reserva;

import java.util.List;

public class ReservasAdapter extends RecyclerView.Adapter<ReservasAdapter.ViewHolder> {

    public interface OnReservaActionListener {
        void onCambiarEstado(Reserva reserva, String nuevoEstado);
    }

    // Paleta de colores por posición (igual que el mockup)
    private static final String[] COLORES = {
        "#D4AF37",  // dorado
        "#D4537E",  // rosa
        "#378ADD",  // azul
        "#1D9E75",  // verde
        "#A855F7",  // púrpura
        "#F59E0B",  // ámbar
        "#EC4899",  // pink
        "#06B6D4",  // cyan
    };

    private List<Reserva> data;
    private final OnReservaActionListener listener;

    public ReservasAdapter(List<Reserva> data, OnReservaActionListener listener) {
        this.data     = data;
        this.listener = listener;
    }

    public void setData(List<Reserva> newData) {
        this.data = newData;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_reserva, parent, false);
        return new ViewHolder(v);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        holder.bind(data.get(position), position);
    }

    @Override
    public int getItemCount() { return data.size(); }

    class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvHora, tvNombre, tvServicios, tvEstado, tvTotal, tvDuracion;
        View viewColorBar;
        LinearLayout llTarjeta;
        Button btnAccion;

        ViewHolder(View v) {
            super(v);
            tvHora       = v.findViewById(R.id.tvHoraReserva);
            tvNombre     = v.findViewById(R.id.tvClienteNombre);
            tvServicios  = v.findViewById(R.id.tvServicios);
            tvEstado     = v.findViewById(R.id.tvEstado);
            tvTotal      = v.findViewById(R.id.tvTotal);
            tvDuracion   = v.findViewById(R.id.tvDuracion);
            viewColorBar = v.findViewById(R.id.viewColorBar);
            llTarjeta    = v.findViewById(R.id.llTarjeta);
            btnAccion    = v.findViewById(R.id.btnAccion);
        }

        void bind(Reserva r, int position) {
            // Color de la cita según posición
            String hex = COLORES[position % COLORES.length];
            int color  = Color.parseColor(hex);

            // Hora
            tvHora.setText(r.horaInicio != null ? r.horaInicio.substring(0, 5) : "");

            // Barra lateral del color de la cita
            viewColorBar.setBackgroundColor(color);

            // Fondo tintado de la tarjeta (10% opacidad del color)
            int alpha = Color.argb(25,
                Color.red(color), Color.green(color), Color.blue(color));
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(alpha);
            bg.setCornerRadius(dpToPx(8));
            llTarjeta.setBackground(bg);

            // Nombre
            tvNombre.setText(r.clienteNombre);
            tvNombre.setTextColor(color);

            // Servicio
            tvServicios.setText(r.servicios != null ? r.servicios : "");

            // Estado con badge del color
            tvEstado.setText(r.estado != null ? r.estado.toUpperCase() : "");
            tvEstado.setTextColor(color);
            GradientDrawable badgeBg = new GradientDrawable();
            badgeBg.setColor(Color.argb(40,
                Color.red(color), Color.green(color), Color.blue(color)));
            badgeBg.setCornerRadius(dpToPx(4));
            tvEstado.setBackground(badgeBg);

            // Total
            tvTotal.setText(String.format("%.0f€", r.total));

            // Duración (hora inicio - fin)
            String dur = "";
            if (r.horaInicio != null && r.horaFin != null) {
                dur = r.horaInicio.substring(0, 5) + " – " + r.horaFin.substring(0, 5);
            }
            tvDuracion.setText(dur);

            // Botón gestionar
            boolean esFinal = "cancelada".equals(r.estado) || "realizada".equals(r.estado);
            btnAccion.setVisibility(esFinal ? View.GONE : View.VISIBLE);
            btnAccion.setOnClickListener(v -> mostrarDialogEstado(r, v.getContext()));
        }

        private void mostrarDialogEstado(Reserva r, Context ctx) {
            View dlgView = LayoutInflater.from(ctx)
                    .inflate(R.layout.dialog_gestionar, null);

            // Poblar datos
            TextView dlgNombre   = dlgView.findViewById(R.id.dlgNombre);
            TextView dlgEstado   = dlgView.findViewById(R.id.dlgEstado);
            TextView dlgServicio = dlgView.findViewById(R.id.dlgServicio);
            TextView dlgHorario  = dlgView.findViewById(R.id.dlgHorario);
            TextView dlgTotal    = dlgView.findViewById(R.id.dlgTotal);
            Button dlgPend  = dlgView.findViewById(R.id.dlgBtnPendiente);
            Button dlgConf  = dlgView.findViewById(R.id.dlgBtnConfirmada);
            Button dlgReal  = dlgView.findViewById(R.id.dlgBtnRealizada);
            Button dlgCanc  = dlgView.findViewById(R.id.dlgBtnCancelada);

            dlgNombre.setText(r.clienteNombre != null ? r.clienteNombre : "Cliente");
            dlgEstado.setText(r.estado != null ? r.estado.toUpperCase() : "");
            String colorStr = COLORES[getAdapterPosition() % COLORES.length];
            int col = Color.parseColor(colorStr);
            dlgEstado.setTextColor(col);
            GradientDrawable badgeBg = new GradientDrawable();
            badgeBg.setColor(Color.argb(40, Color.red(col), Color.green(col), Color.blue(col)));
            badgeBg.setCornerRadius(dpToPx(4));
            dlgEstado.setBackground(badgeBg);
            dlgServicio.setText(r.servicios != null ? r.servicios : "—");
            String horario = (r.horaInicio != null && r.horaFin != null)
                    ? r.horaInicio.substring(0,5) + " – " + r.horaFin.substring(0,5) : "—";
            dlgHorario.setText(horario);
            dlgTotal.setText(String.format("%.0f€", r.total));

            AlertDialog dialog = new AlertDialog.Builder(ctx)
                    .setView(dlgView)
                    .create();

            // Fondo del dialog oscuro
            if (dialog.getWindow() != null) {
                dialog.getWindow().setBackgroundDrawableResource(R.drawable.bg_dialog);
            }

            dlgPend.setOnClickListener(v -> { listener.onCambiarEstado(r, "pendiente");   dialog.dismiss(); });
            dlgConf.setOnClickListener(v -> { listener.onCambiarEstado(r, "confirmada");  dialog.dismiss(); });
            dlgReal.setOnClickListener(v -> { listener.onCambiarEstado(r, "realizada");   dialog.dismiss(); });
            dlgCanc.setOnClickListener(v -> { listener.onCambiarEstado(r, "cancelada");   dialog.dismiss(); });

            // Ocultar botones según estado actual
            if ("confirmada".equals(r.estado)) dlgPend.setVisibility(View.GONE);
            if ("pendiente".equals(r.estado))  dlgReal.setVisibility(View.GONE);

            dialog.show();
        }

        private int dpToPx(int dp) {
            return (int) (dp * itemView.getContext()
                    .getResources().getDisplayMetrics().density);
        }
    }
}
