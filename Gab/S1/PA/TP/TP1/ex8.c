#include <stdio.h>
#include <omp.h>


void swap(int* a, int* b){
    int temp = *a;
    *a = *b;
    *b = temp;
}

int partitionner(int* tab, int head, int tail, int piv){
    swap(&tab[piv], &tab[tail]);
    int i = head;
    for(int j=head; j<tail; j++){
        if(tab[j] <= tab[tail]){
            swap(&tab[i], &tab[j]);
            i++;
        }
    }
    swap(&tab[i], &tab[tail]);
    return i;
}

void quicksort(int *tab, int head, int tail){
    if(head < tail){
        int piv = head + (tail - head) / 2;
        piv = partitionner(tab, head, tail, piv);
        #pragma omp task
        printf("Thread %d is sorting from index %d to %d\n", omp_get_thread_num(), head, piv-1);
        quicksort(tab, head, piv-1);
        #pragma omp task
        printf("Thread %d is sorting from index %d to %d\n", omp_get_thread_num(), piv+1, tail);
        quicksort(tab, piv+1, tail);
        #pragma omp taskwait
    }
}

int main(){
    int tab[5] = {5, 2, 9, 1, 5};
    #pragma omp parallel
    {
        #pragma omp single
        {
            quicksort(tab, 0, 4);
        }
    }
    
    for(int i=0; i<5; i++){
        printf("%d ", tab[i]);
    }
    return 0;
}