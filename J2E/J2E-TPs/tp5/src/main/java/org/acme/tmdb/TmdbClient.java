package org.acme.tmdb;

import jakarta.enterprise.context.ApplicationScoped;
import org.acme.tmdb.dto.Acteur;
import org.acme.tmdb.dto.Film;
import org.acme.tmdb.dto.Personne;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import uk.co.conoregan.themoviedbapi.TmdbApi;
import uk.co.conoregan.themoviedbapi.model.movies.Credits;
import uk.co.conoregan.themoviedbapi.model.people.PersonDb;
import uk.co.conoregan.themoviedbapi.tools.TmdbException;

import java.util.List;

/**
 * TP3 - Exercice 2 : classe qui sert d'INTERFACE avec TMDB.
 * Elle utilise la petite bibliotheque cliente "themoviedbapi" (uk.co.conoregan)
 * et transforme ses objets en nos propres objets simples (Film, Acteur, Personne).
 */
@ApplicationScoped
public class TmdbClient {

    private static final String LANGUE = "fr-FR";   // reponses en francais
    private static final String REGION = "FR";      // films a l'affiche en France
    private static final String URL_IMAGES = "https://image.tmdb.org/t/p/w300";

    // La cle est lue dans application.properties (tmdb.api-key)
    @ConfigProperty(name = "tmdb.api-key")
    String cleApi;

    private TmdbApi api;

    /** TP5 : public pour que TmdbGateway reutilise ce client. */
    public TmdbApi api() {
        if (cleApi == null || cleApi.isBlank() || cleApi.startsWith("METTRE")) {
            throw new IllegalStateException("Cle TMDB manquante : renseignez tmdb.api-key dans application.properties");
        }
        if (api == null) {
            api = new TmdbApi(cleApi);
        }
        return api;
    }

    /** 1) Films a l'affiche cette semaine, en francais.  (GET /3/movie/now_playing) */
    public List<Film> filmsALAffiche() throws TmdbException {
        return api().getMovieLists().getNowPlaying(LANGUE, 1, REGION).getResults().stream()
                .map(m -> new Film(m.getId(), m.getTitle(), m.getReleaseDate(), image(m.getPosterPath()), m.getOverview()))
                .toList();
    }

    /** 2) Distribution d'un film.  (GET /3/movie/{id}/credits) */
    public List<Acteur> distribution(int filmId) throws TmdbException {
        Credits credits = api().getMovies().getCredits(filmId, LANGUE);
        return credits.getCast().stream()
                .map(c -> new Acteur(c.getId(), c.getName(), c.getCharacter(), image(c.getProfilePath())))
                .toList();
    }

    /** 3) et 4) Details d'une personne : date de naissance + photo.  (GET /3/person/{id}) */
    public Personne personne(int personneId) throws TmdbException {
        PersonDb p = api().getPeople().getDetails(personneId, LANGUE);
        return new Personne(p.getId(), p.getName(), p.getBirthday(), p.getPlaceOfBirth(), image(p.getProfilePath()));
    }

    private static String image(String chemin) {
        return chemin == null ? null : URL_IMAGES + chemin;
    }
}
