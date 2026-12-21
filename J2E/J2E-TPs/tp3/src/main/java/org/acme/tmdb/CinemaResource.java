package org.acme.tmdb;

import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.acme.tmdb.dto.Acteur;
import org.acme.tmdb.dto.Film;
import org.acme.tmdb.dto.Personne;

import java.net.URI;
import java.util.List;

/**
 * TP3 - Exercice 2 : NOTRE service REST (RESTEasy Reactive).
 * C'est lui (et pas TMDB) que l'application React interroge.
 *
 *   GET /cinema/films                          -> films a l'affiche (fr)
 *   GET /cinema/films/{id}/distribution        -> distribution d'un film
 *   GET /cinema/personnes/{id}                 -> details d'une personne (date de naissance, photo)
 *   GET /cinema/personnes/{id}/photo           -> redirige vers la photo
 *
 *   Les enchainements demandes dans le sujet :
 *   GET /cinema/premier-film/distribution      -> distribution du 1er film a l'affiche
 *   GET /cinema/premier-film/premiere-personne -> 1ere personne de cette distribution (date de naissance)
 *   GET /cinema/premier-film/premiere-personne/photo -> sa photo
 */
@Path("/cinema")
@Produces(MediaType.APPLICATION_JSON)
public class CinemaResource {

    @Inject
    CinemaService cinema;

    @GET
    @Path("/films")
    public List<Film> films() {
        return cinema.filmsALAffiche();
    }

    @GET
    @Path("/films/{id}/distribution")
    public List<Acteur> distribution(@PathParam("id") int filmId) {
        return cinema.distribution(filmId);
    }

    @GET
    @Path("/personnes/{id}")
    public Personne personne(@PathParam("id") int personneId) {
        return cinema.personne(personneId);
    }

    @GET
    @Path("/personnes/{id}/photo")
    public Response photo(@PathParam("id") int personneId) {
        return redirigerVersPhoto(cinema.personne(personneId));
    }

    @GET
    @Path("/premier-film/distribution")
    public List<Acteur> distributionDuPremierFilm() {
        return cinema.distributionDuPremierFilm();
    }

    @GET
    @Path("/premier-film/premiere-personne")
    public Personne premierePersonne() {
        return cinema.premierePersonneDuPremierFilm();
    }

    @GET
    @Path("/premier-film/premiere-personne/photo")
    public Response photoPremierePersonne() {
        return redirigerVersPhoto(cinema.premierePersonneDuPremierFilm());
    }

    private Response redirigerVersPhoto(Personne p) {
        if (p.photo() == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("Pas de photo").build();
        }
        return Response.temporaryRedirect(URI.create(p.photo())).build();
    }
}
