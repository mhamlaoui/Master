package fr.unilim.cinegraph.tmdb;

/** Erreur lors d'un appel a TMDB (son message est visible dans la reponse GraphQL). */
public class TmdbIndisponibleException extends RuntimeException {
    public TmdbIndisponibleException(String appel, Throwable cause) {
        super("Appel TMDB impossible (" + appel + ") : " + cause.getMessage(), cause);
    }
}
