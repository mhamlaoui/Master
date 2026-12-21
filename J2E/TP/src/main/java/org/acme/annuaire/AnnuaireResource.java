package org.acme.annuaire;

import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.NewCookie;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Path("/annuaire")
@ApplicationScoped
public class AnnuaireResource {
    private final Map<String, String> annuaire = new HashMap<>();
    private final Map<String, String> sessions = new HashMap<>();

    void onStart(@Observes StartupEvent ev) {
        annuaire.put("admin", "admin");
    }

    private boolean estConnecte(String session) {
        String login = sessions.get(session);
        return login != null && annuaire.containsKey(login);
    }

    private Response connexionRequise() {
        return Response.seeOther(URI.create("/login.html")).build();
    }

    private Response erreur(Response.Status statut, String message) {
        return Response.status(statut).type(MediaType.TEXT_HTML)
                .entity("<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>Erreur</title></head>"
                        + "<body><h2>Erreur</h2><p>" + message
                        + "</p><a href='/login.html'>Connexion</a> <a href='/annuaire'>Annuaire</a></body></html>")
                .build();
    }

    private static String echapper(String texte) {
        return texte.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public synchronized Response afficherAnnuaire(@QueryParam("suppr") String suppr,
                                                  @CookieParam("annuaire_session") String session) {
        if (!estConnecte(session)) {
            return connexionRequise();
        }
        if (suppr != null && !suppr.isEmpty()) {
            annuaire.remove(suppr);
            sessions.values().removeIf(suppr::equals);
            if (!estConnecte(session)) {
                return connexionRequise();
            }
        }
        String utilisateurs = annuaire.keySet().stream().sorted()
                .map(nom -> "<li>" + echapper(nom) + " <a href='/annuaire?suppr="
                        + URLEncoder.encode(nom, StandardCharsets.UTF_8) + "'>[Supprimer]</a></li>")
                .collect(Collectors.joining(""));
        return Response.ok("<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>Annuaire</title></head><body>"
                + "<h2>Inscription</h2><form method='POST' action='/annuaire'>"
                + "Login: <input type='text' name='login' required/><br/>"
                + "MDP: <input type='password' name='mdp' required/><br/>"
                + "<button type='submit'>S'inscrire</button></form>"
                + "<h2>Utilisateurs inscrits :</h2><ul>" + utilisateurs + "</ul></body></html>",
                MediaType.TEXT_HTML).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public synchronized Response inscrire(@FormParam("login") String login, @FormParam("mdp") String mdp,
                                          @CookieParam("annuaire_session") String session) {
        if (!estConnecte(session)) {
            return connexionRequise();
        }
        if (login == null || login.isBlank() || mdp == null || mdp.isBlank()) {
            return erreur(Response.Status.BAD_REQUEST, "Login et mot de passe obligatoires.");
        }
        if (annuaire.containsKey(login)) {
            return erreur(Response.Status.CONFLICT, "Ce login est deja inscrit.");
        }
        annuaire.put(login, mdp);
        return Response.seeOther(URI.create("/annuaire")).build();
    }

    @POST
    @Path("/login")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public synchronized Response authentifier(@FormParam("login") String login, @FormParam("mdp") String mdp,
                                               @CookieParam("annuaire_session") String ancienneSession) {
        if (login == null || mdp == null || !annuaire.containsKey(login) || !annuaire.get(login).equals(mdp)) {
            return erreur(Response.Status.UNAUTHORIZED, "Login ou mot de passe incorrect.");
        }
        sessions.remove(ancienneSession);
        String session = UUID.randomUUID().toString();
        sessions.put(session, login);
        NewCookie cookie = new NewCookie.Builder("annuaire_session").value(session).path("/")
                .httpOnly(true).sameSite(NewCookie.SameSite.LAX).build();
        return Response.seeOther(URI.create("/annuaire")).cookie(cookie).build();
    }
}
