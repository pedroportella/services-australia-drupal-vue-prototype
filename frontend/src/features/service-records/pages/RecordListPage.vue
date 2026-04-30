<script setup lang="ts">
import { onMounted } from 'vue';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const store = useServiceRecordStore();

onMounted(() => {
  void store.loadRecords();
});
</script>

<template>
  <section class="page-section">
    <p class="eyebrow">Staff view</p>
    <h1>Submitted records</h1>
    <p>Search and filtering will be added after the core submission flow is complete.</p>

    <p v-if="store.loading">Loading records...</p>
    <p v-else-if="store.error" class="alert" role="alert">{{ store.error }}</p>
    <div v-else-if="store.records.length" class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th scope="col">Reference</th>
            <th scope="col">Applicant</th>
            <th scope="col">Status</th>
            <th scope="col">Submitted</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in store.records" :key="record.id">
            <td><RouterLink :to="`/records/${record.id}`">{{ record.referenceNumber }}</RouterLink></td>
            <td>{{ record.applicantName }}</td>
            <td>{{ record.status }}</td>
            <td>{{ record.submittedAt ?? 'Not available' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else>No submitted records yet.</p>
  </section>
</template>
