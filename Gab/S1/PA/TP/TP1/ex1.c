#include <omp.h>
#include <stdio.h>

#define OCCUPATION 10:
export OMP_NUM_THREADS=4

int main(){
    int i = -1;
    double temps_initial;
    #pragma omp parallel
    {
        temps_initial=omp_get_wtime();
        int j;
        i = omp_get_thread_num();
        for (j=0; j<OCCUPATION;j++);
        printf("La valeur parallele est %d\n", i);
        printf("Temps d'execution du thread %d : %f secondes\n", i, omp_get_wtime() - temps_initial);

    }
   
    printf("La valeur séquentielle est %d\n", i);
}
