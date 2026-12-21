#include <omp.h>
#include <stdio.h>

int main(){
   
    #pragma omp parallel
    {
        #pragma omp master
        {
            printf("thread master\n");
        }
        #pragma omp barrier
        #pragma omp single
        {
            printf("thread single\n");
        }
    }
}