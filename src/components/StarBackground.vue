<template>
  <div class="star-background" aria-hidden="true">
    <div class="star-layer layer-a" />
    <div class="star-layer layer-b" />
    <div class="star-layer layer-c" />
    <div class="nebula nebula-a" />
    <div class="nebula nebula-b" />
  </div>
</template>

<style scoped>
.star-background {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 20% 10%, rgba(47, 139, 255, 0.22), transparent 34%),
    radial-gradient(circle at 78% 18%, rgba(255, 93, 177, 0.16), transparent 30%),
    radial-gradient(circle at 50% 88%, rgba(65, 255, 184, 0.12), transparent 32%),
    #040713;
  pointer-events: none;
  z-index: -2;
}

.star-layer {
  position: absolute;
  inset: -20%;
  background-repeat: repeat;
  opacity: 0.74;
  transform-origin: center;
}

.layer-a {
  background-image:
    radial-gradient(circle, rgba(255, 255, 255, 0.82) 0 1px, transparent 1.4px),
    radial-gradient(circle, rgba(85, 214, 255, 0.9) 0 1px, transparent 1.3px);
  background-size: 92px 92px, 146px 146px;
  animation: drift 90s linear infinite;
}

.layer-b {
  background-image:
    radial-gradient(circle, rgba(124, 247, 183, 0.68) 0 1px, transparent 1.5px),
    radial-gradient(circle, rgba(255, 114, 182, 0.68) 0 1px, transparent 1.5px);
  background-size: 180px 180px, 260px 260px;
  animation: drift 130s linear infinite reverse;
}

.layer-c {
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.36) 0 1px, transparent 1.5px);
  background-size: 54px 54px;
  opacity: 0.32;
  animation: pulse-stars 7s ease-in-out infinite;
}

.nebula {
  position: absolute;
  width: 42vw;
  height: 42vw;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.18;
}

.nebula-a {
  left: -8vw;
  top: 18vh;
  background: #2ab7ff;
}

.nebula-b {
  right: -12vw;
  bottom: 4vh;
  background: #ff5e9d;
}

@keyframes drift {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(6%, 4%, 0) rotate(4deg);
  }
}

@keyframes pulse-stars {
  0%,
  100% {
    opacity: 0.22;
  }
  50% {
    opacity: 0.42;
  }
}
</style>
