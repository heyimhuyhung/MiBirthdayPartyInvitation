// =============================================================================
// INTERACTIVE HOVER — 3D Tilt Effect
// Hiệu ứng nghiêng 3D theo con trỏ chuột cho mọi phần tử .interactive-hover
// Phối hợp với CSS Interactive Hover System trong styles.css
//
// Đặc điểm:
// - Dùng requestAnimationFrame để mượt mà, không giật
// - Tôn trọng prefers-reduced-motion (tắt hiệu ứng nếu người dùng yêu cầu)
// - Tilt strength 6° phù hợp phong cách thanh lịch (elegant)
// - Tự động phát hiện và áp dụng lên tất cả .interactive-hover elements
// =============================================================================

(function () {
  'use strict';

  // ── Configuration ──
  var TILT_STRENGTH = 6; // Độ nghiêng tối đa (đơn vị: degree)

  // ── Helper: đọc giá trị CSS custom property ──
  function readCSSVar(el, varName, fallback) {
    var value = getComputedStyle(el).getPropertyValue(varName).trim();
    return value || fallback;
  }

  // ── Kiểm tra prefers-reduced-motion ──
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // ── Khởi tạo hiệu ứng tilt cho một phần tử ──
  function initTilt(el) {
    // Lấy giá trị lift và scale từ CSS custom properties
    var lift = readCSSVar(el, '--ih-lift', '-10px');
    var scale = readCSSVar(el, '--ih-scale', '1.045');

    // Biến lưu trữ trạng thái animation frame
    var rafId = null;
    var currentRotateX = 0;
    var currentRotateY = 0;

    // ── Mouse move handler: tính toán góc nghiêng theo vị trí chuột ──
    el.addEventListener('mousemove', function (e) {
      // Hủy frame cũ nếu có (tránh queue chồng chất)
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(function () {
        var rect = el.getBoundingClientRect();
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;

        // Tính khoảng cách chuột so với tâm phần tử
        var mouseX = e.clientX - rect.left - centerX;
        var mouseY = e.clientY - rect.top - centerY;

        // Tính góc nghiêng (đảo trục Y để nghiêng tự nhiên)
        currentRotateX = (-mouseY / centerY) * TILT_STRENGTH;
        currentRotateY = (mouseX / centerX) * TILT_STRENGTH;

        // Giới hạn góc nghiêng trong phạm vi cho phép
        currentRotateX = Math.max(-TILT_STRENGTH, Math.min(TILT_STRENGTH, currentRotateX));
        currentRotateY = Math.max(-TILT_STRENGTH, Math.min(TILT_STRENGTH, currentRotateY));

        // Áp dụng transform kết hợp lift + scale + tilt
        el.style.transform =
          'translateY(' + lift + ') scale(' + scale + ') ' +
          'rotateX(' + currentRotateX.toFixed(2) + 'deg) ' +
          'rotateY(' + currentRotateY.toFixed(2) + 'deg)';

        rafId = null;
      });
    });

    // ── Mouse leave handler: reset về trạng thái ban đầu ──
    el.addEventListener('mouseleave', function () {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      // Xóa inline style để CSS transition tự chạy về vị trí gốc
      el.style.transform = '';
      currentRotateX = 0;
      currentRotateY = 0;
    });
  }

  // ── Khởi tạo khi DOM sẵn sàng ──
  document.addEventListener('DOMContentLoaded', function () {
    // Không khởi tạo nếu người dùng yêu cầu giảm chuyển động
    if (prefersReducedMotion()) {
      return;
    }

    // Tìm tất cả phần tử có class .interactive-hover và khởi tạo tilt
    var hoverElements = document.querySelectorAll('.interactive-hover');
    hoverElements.forEach(function (el) {
      initTilt(el);
    });

    // ── Lắng nghe thay đổi reduced-motion preference (real-time) ──
    if (window.matchMedia) {
      var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      motionQuery.addEventListener('change', function () {
        // Nếu bật reduced-motion, xóa hết inline transform
        if (motionQuery.matches) {
          hoverElements.forEach(function (el) {
            el.style.transform = '';
          });
        }
      });
    }
  });
})();
