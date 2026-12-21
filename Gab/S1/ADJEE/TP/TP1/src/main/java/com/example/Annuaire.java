package com.example;

import io.quarkus.qute.Template;
import io.quarkus.qute.TemplateInstance;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.HashMap;
import java.util.List;

@Path("/annuaire")
public class Annuaire {

    @Inject
    Template index;

    @Inject
    Template error;

    // La map statique est partagée par la page HTML et par l'API REST
    private static HashMap<String, String> annuaire = new HashMap<>();

    public record Item(String key, String val) {}

    void onStart(@Observes StartupEvent ev) {
        annuaire.put("admin", "1234");
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance pageHtml(@QueryParam("login") String login, @QueryParam("pass") String pass, @QueryParam("suppr") String suppr) {
        if (login != null && !login.isBlank() && pass != null) {
            annuaire.put(login, pass);
        } else if (suppr != null && !suppr.isBlank()) {
            annuaire.remove(suppr);
        }

        List<Item> items = annuaire.entrySet().stream()
                .map(e -> new Item(e.getKey(), e.getValue()))
                .toList();

        return index.data("items", items);
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance connexionPost(@FormParam("login") String login, @FormParam("pass") String pass) {
        if (login != null && annuaire.containsKey(login) && annuaire.get(login).equals(pass)) {
            List<Item> items = annuaire.entrySet().stream()
                    .map(e -> new Item(e.getKey(), e.getValue()))
                    .toList();
            return index.data("items", items);
        } else {
            return error.instance();
        }
    }
    @GET
    @Path("/api")
    @Produces(MediaType.APPLICATION_JSON)
    public List<Item> getItemsJson() {
        return annuaire.entrySet().stream()
                .map(e -> new Item(e.getKey(), e.getValue()))
                .toList();
    }

    @POST
    @Path("/api")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public List<Item> addItemJson(Item item) {
        if (item != null && item.key() != null && item.val() != null) {
            annuaire.put(item.key(), item.val());
        }
        return getItemsJson();
    }
}