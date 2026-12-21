#include <omp.h>
#include <stdio.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>


int* carre(int* tab, int taille){
    #pragma omp parallel for
    for(int i=0; i<taille; i++){
        tab[i] = tab[i] * tab[i];
    }
    return tab;
}



int main(int argc, char *argv[]){

    int taille = atoi(argv[1]);
    int* tab = malloc(taille * sizeof(int));
    srand(time(NULL));

    #pragma omp parallel for
    for(int i=0; i<taille; i++){
        tab[i] = rand() % 100;
        int id = omp_get_thread_num();
        int nb = omp_get_num_threads();
        printf("Itération %d thread %d sur %d threads\n", i, id, nb);
    }
   free(tab);
   return 0;
    
    

}