package com.gestionbarber.app.adapters;

import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.RecyclerView;
import com.gestionbarber.app.R;
import com.gestionbarber.app.models.Reserva;
import java.util.ArrayList;
import java.util.List;

public class CalendarioAdapter extends RecyclerView.Adapter<CalendarioAdapter.DiaVH> {

    public interface OnDiaClickListener {
        void onDiaClick(String fecha, List<Reserva> reservas);
    }

    // Paleta de colores por posición — igual que ReservasAdapter y el mockup
    public static final String[] COLORES = {
        "#D4AF37",  // dorado
        "#D4537E",  // rosa
        "#378ADD",  // azul
        "#1D9E75",  // verde teal
        "#A855F7",  // púrpura
        "#F59E0B",  // ámbar
        "#EC4899",  // pink
        "#06B6D4",  // cyan
    };

    private static final String COLOR_HOY = "#D4AF37";

    private List<String> dias;
    private List<List<Reserva>> reservasPorDia;
    private int diaSeleccionado = -1;
    private String hoyStr;
    private OnDiaClickListener listener;
    private Context ctx;

    public CalendarioAdapter(Context ctx, List<String> dias,
                             List<List<Reserva>> reservasPorDia,
                             String hoyStr, OnDiaClickListener listener) {
        this.ctx = ctx;
        this.dias = dias;
        this.reservasPorDia = reservasPorDia;
        this.hoyStr = hoyStr;
        this.listener = listener;
    }

    @NonNull
    @Override
    public DiaVH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(ctx).inflate(R.layout.item_dia_calendario, parent, false);
        return new DiaVH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull DiaVH h, int pos) {
        String dia = dias.get(pos);
        List<Reserva> reservas = reservasPorDia.get(pos);

        if (dia.isEmpty()) {
            h.cardDia.setVisibility(View.INVISIBLE);
            return;
        }

        h.cardDia.setVisibility(View.VISIBLE);
        h.tvDia.setText(dia);
        boolean esHoy        = dia.equals(hoyStr);
        boolean seleccionado = pos == diaSeleccionado;

        // Fondo y color del número según estado
        if (seleccionado) {
            h.cardDia.setCardBackgroundColor(Color.parseColor("#2a1f00"));
            h.tvDia.setTextColor(Color.parseColor(COLOR_HOY));
        } else if (esHoy) {
            h.cardDia.setCardBackgroundColor(Color.parseColor("#1a1500"));
            h.tvDia.setTextColor(Color.parseColor(COLOR_HOY));
        } else if (!reservas.isEmpty()) {
            h.cardDia.setCardBackgroundColor(Color.parseColor("#1e1e1e"));
            h.tvDia.setTextColor(Color.parseColor("#e8e8e8"));
        } else {
            h.cardDia.setCardBackgroundColor(Color.parseColor("#141414"));
            h.tvDia.setTextColor(Color.parseColor("#555555"));
        }

        // Puntos de colores por posición de cada cita (máx 3 puntos)
        h.llPuntos.removeAllViews();
        int max = Math.min(reservas.size(), 3);
        for (int i = 0; i < max; i++) {
            View punto = new View(ctx);
            // Cada punto tiene el color de la cita según su posición en la lista global
            // Como no tenemos el índice global aquí, usamos i dentro del día
            String colorHex = COLORES[i % COLORES.length];
            GradientDrawable gd = new GradientDrawable();
            gd.setShape(GradientDrawable.OVAL);
            gd.setColor(Color.parseColor(colorHex));
            punto.setBackground(gd);
            int dp5 = dpToPx(5);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp5, dp5);
            lp.setMargins(2, 0, 2, 0);
            punto.setLayoutParams(lp);
            h.llPuntos.addView(punto);
        }

        h.cardDia.setOnClickListener(v -> {
            int prev = diaSeleccionado;
            diaSeleccionado = h.getAdapterPosition();
            if (prev >= 0) notifyItemChanged(prev);
            notifyItemChanged(diaSeleccionado);
            if (listener != null) listener.onDiaClick(dia, reservas);
        });
    }

    @Override
    public int getItemCount() { return dias.size(); }

    private int dpToPx(int dp) {
        return (int) (dp * ctx.getResources().getDisplayMetrics().density);
    }

    static class DiaVH extends RecyclerView.ViewHolder {
        CardView cardDia;
        TextView tvDia;
        LinearLayout llPuntos;

        DiaVH(View v) {
            super(v);
            cardDia  = v.findViewById(R.id.cardDia);
            tvDia    = v.findViewById(R.id.tvDia);
            llPuntos = v.findViewById(R.id.llPuntos);
        }
    }
}
