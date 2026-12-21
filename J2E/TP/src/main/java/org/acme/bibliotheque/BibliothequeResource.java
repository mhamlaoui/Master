package org.acme.bibliotheque;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;

@Path("/bibliotheque")
@Produces(MediaType.TEXT_HTML)
public class BibliothequeResource {
    @Inject
    Bibliotheque bibliotheque;

    @GET
    public String afficher() {
        return BibliothequeVue.afficher(bibliotheque.obtenirListe());
    }

    @GET
    @Path("/recherche")
    public String rechercher(@QueryParam("titre") String titre) {
        Livre livre = bibliotheque.rechercherParTitre(titre);
        if (livre == null) {
            return afficher();
        }
        return BibliothequeVue.resultat(livre);
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response ajouter(@FormParam("titre") String titre, @FormParam("auteur") String auteur,
                            @FormParam("nbExemplaires") int nbExemplaires) {
        bibliotheque.addLivre(titre, auteur, nbExemplaires);
        return retourListe();
    }

    @POST
    @Path("/modifier")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response modifier(@FormParam("titre") String titre,
                             @FormParam("nbExemplaires") int nbExemplaires) {
        bibliotheque.mettreAJourNbreExemplaires(titre, nbExemplaires);
        return retourListe();
    }

    @POST
    @Path("/supprimer")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response supprimer(@FormParam("titre") String titre) {
        bibliotheque.supprimerLivre(titre);
        return retourListe();
    }

    private Response retourListe() {
        return Response.seeOther(URI.create("/bibliotheque")).build();
    }
}
