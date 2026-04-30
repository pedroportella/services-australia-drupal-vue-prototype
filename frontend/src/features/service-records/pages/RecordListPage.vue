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
    <h1>Submitted records</h1>
    <p>This page will support staff search, filtering and read-only record access.</p>

    <p v-if="store.loading">Loading records...</p>
    <p v-else-if="store.error" role="alert">{{ store.error }}</p>
    <ul v-else-if="store.records.length">
      <li v-for="record in store.records" :key="record.id">
        <RouterLink :to="`/records/${record.id}`">
          {{ record.referenceNumber }} - {{ record.applicantName }}
        </RouterLink>
      </li>
    </ul>
    <p v-else>No submitted records yet.</p>
  </section>
</template>
