package com.gestionbarber.app.utils;

import android.content.Context;
import android.content.SharedPreferences;

public class SessionManager {

    private static final String PREF_NAME  = "GBSession";
    private static final String KEY_TOKEN  = "token";
    private static final String KEY_NOMBRE = "nombre";
    private static final String KEY_EMAIL  = "email";
    private static final String KEY_ROL    = "rol";

    private final SharedPreferences prefs;

    public SessionManager(Context context) {
        prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public void saveSession(String token, String nombre, String email, String rol) {
        prefs.edit()
                .putString(KEY_TOKEN,  token)
                .putString(KEY_NOMBRE, nombre)
                .putString(KEY_EMAIL,  email)
                .putString(KEY_ROL,    rol)
                .apply();
    }

    public String getToken()  { return prefs.getString(KEY_TOKEN,  null); }
    public String getNombre() { return prefs.getString(KEY_NOMBRE, ""); }
    public String getEmail()  { return prefs.getString(KEY_EMAIL,  ""); }
    public String getRol()    { return prefs.getString(KEY_ROL,    ""); }

    public boolean isLoggedIn() { return getToken() != null; }
    public boolean isAdmin()    { return "admin".equals(getRol()); }

    public String getBearerToken() { return "Bearer " + getToken(); }

    public void clearSession() {
        prefs.edit().clear().apply();
    }
}
