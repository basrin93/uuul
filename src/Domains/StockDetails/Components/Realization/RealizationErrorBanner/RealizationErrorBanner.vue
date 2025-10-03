<template>
  <div class="realization-error-banner">
    <div class="banner-content">
      <div class="banner-icon-container">
        <v-icon size="56" class="banner-icon">mdi-tools</v-icon>
        <div class="pulse-circle"></div>
      </div>
      <div class="banner-text">
        <div class="banner-title">Временные технические неполадки</div>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
.realization-error-banner
  padding: 32px
  text-align: center
  position: relative
  overflow: hidden
  margin: 16px 0

.banner-content
  display: flex
  flex-direction: column
  align-items: center
  gap: 24px
  position: relative
  z-index: 1

.banner-icon-container
  position: relative
  display: flex
  align-items: center
  justify-content: center

.banner-icon
  color: #232B34
  filter: drop-shadow(0 2px 4px rgba(35, 43, 52, 0.1))
  animation: bounce 2s infinite

.pulse-circle
  position: absolute
  width: 80px
  height: 80px
  border: 2px solid #232B34
  border-radius: 50%
  opacity: 0.3
  animation: pulse 2s infinite

.banner-text
  display: flex
  flex-direction: column
  align-items: center
  gap: 12px
  max-width: 500px

.banner-title
  font-size: 20px
  font-weight: 500
  color: #232B34
  margin-bottom: 8px

.banner-description
  font-size: 16px
  color: #495057
  line-height: 1.6
  text-align: center

@media (max-width: 600px)
  .realization-error-banner
    padding: 24px 16px

  .banner-title
    font-size: 20px

  .banner-description
    font-size: 14px
</style>
