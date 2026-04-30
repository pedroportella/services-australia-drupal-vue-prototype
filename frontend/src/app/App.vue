<template>
  <div class="app-shell">
    <header class="app-header">
      <RouterLink class="brand" to="/">Citizen Service Record</RouterLink>
      <nav aria-label="Primary navigation">
        <RouterLink to="/records">Records</RouterLink>
        <RouterLink to="/records/new">Create record</RouterLink>
      </nav>
    </header>

    <main class="app-main" id="main-content">
      <RouterView />
    </main>
  </div>
</template>
