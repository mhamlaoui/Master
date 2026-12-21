package com.example.rest;

import com.example.dao.Bibliotheque;
import com.example.model.Livre;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/bibliotheque")
public class LivreRessource {

    @Inject
    Bibliotheque bibliotheque;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public List<Livre> obtenirListe() {
        return bibliotheque.obtenirListe();
    }

    @GET
    @Path("/{titre}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response rechercherParTitre(@PathParam("titre") String titre) {
        Livre livre = bibliotheque.rechercherParTitre(titre);
        if (livre == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(livre).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public Response ajouterLivre(Livre livre) {
        bibliotheque.addLivre(livre.getTitre(), livre.getAuteur(), livre.getNbExemplaires());
        return Response.status(Response.Status.CREATED).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response ajouterLivre(@FormParam("nomL") String titre,@FormParam("auteurL") String auteur,@FormParam("nbEx") int nbExemplaires) {
        bibliotheque.addLivre(titre, auteur, nbExemplaires);
        return Response.status(Response.Status.CREATED).build();
    }

    @PUT
    @Path("/{titre}")
    @Consumes(MediaType.TEXT_PLAIN)
    public Response mettreAJourNbreExemplaire(@PathParam("titre") String titre, int nbExemplaires) {
        Livre livre = bibliotheque.rechercherParTitre(titre);
        if (livre == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        bibliotheque.mettreAJourNbreExemplaire(titre, nbExemplaires);
        return Response.ok().build();
    }

    @DELETE
    @Path("/{titre}")
    public Response supprimerLivre(@PathParam("titre") String titre) {
        bibliotheque.supprimerLivre(titre);
        return Response.noContent().build();
    }
}
