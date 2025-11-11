// presentation.js

// 전역 변수
let currentSlide = 1;
const totalSlides = 4;

// DOM 요소 참조
let slides, prevBtn, nextBtn, homeBtn, currentSlideSpan;

// DOM이 로드된 후 초기화
document.addEventListener('DOMContentLoaded', function() {
    // DOM 요소들 가져오기
    slides = document.querySelectorAll('.slide');
    prevBtn = document.getElementById('prevBtn');
    nextBtn = document.getElementById('nextBtn');
    homeBtn = document.getElementById('homeBtn');
    currentSlideSpan = document.getElementById('currentSlide');
    
    // 디버깅: 요소들이 제대로 로드되었는지 확인
    console.log('Elements loaded:', {
        slides: slides.length,
        prevBtn: !!prevBtn,
        nextBtn: !!nextBtn,
        homeBtn: !!homeBtn,
        currentSlideSpan: !!currentSlideSpan
    });
    
    // 초기화
    showSlide(currentSlide);
    
    // 이벤트 리스너 등록
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);
    
    // homeBtn이 존재하는 경우에만 이벤트 리스너 추가
    if (homeBtn) {
        homeBtn.addEventListener('click', goHome);
    }
    
    // 키보드 네비게이션
    document.addEventListener('keydown', handleKeyPress);
});

/**
 * 특정 슬라이드를 보여주는 함수
 * @param {number} n - 보여줄 슬라이드 번호 (1부터 시작)
 */
function showSlide(n) {
    // 모든 슬라이드에서 active 클래스 제거
    slides.forEach(slide => {
        slide.classList.remove('active');
    });
    
    // 선택된 슬라이드에 active 클래스 추가
    slides[n - 1].classList.add('active');
    
    // 슬라이드 카운터 업데이트
    currentSlideSpan.textContent = n;
    
    // 네비게이션 버튼 상태 업데이트
    updateNavigationButtons(n);
}

/**
 * 네비게이션 버튼 상태 업데이트
 * @param {number} slideNumber - 현재 슬라이드 번호
 */
function updateNavigationButtons(slideNumber) {
    prevBtn.disabled = (slideNumber === 1);
    nextBtn.disabled = (slideNumber === totalSlides);
}

/**
 * 다음 슬라이드로 이동
 */
function nextSlide() {
    if (currentSlide < totalSlides) {
        currentSlide++;
        showSlide(currentSlide);
    }
}

/**
 * 이전 슬라이드로 이동
 */
function prevSlide() {
    if (currentSlide > 1) {
        currentSlide--;
        showSlide(currentSlide);
    }
}

/**
 * 홈 페이지로 이동
 */
function goHome() {
    // 확인 대화상자로 사용자 의사 확인
    if (confirm('홈 페이지로 이동하시겠습니까?\n현재 프레젠테이션을 종료합니다.')) {
        window.location.href = 'loginpage.html';
    }
}

/**
 * 키보드 입력 처리
 * @param {KeyboardEvent} e - 키보드 이벤트 객체
 */
function handleKeyPress(e) {
    switch(e.key) {
        case 'ArrowRight':
        case ' ': // 스페이스바
            e.preventDefault(); // 스페이스바의 기본 스크롤 동작 방지
            nextSlide();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            prevSlide();
            break;
        case 'Home':
            e.preventDefault();
            currentSlide = 1;
            showSlide(currentSlide);
            break;
        case 'End':
            e.preventDefault();
            currentSlide = totalSlides;
            showSlide(currentSlide);
            break;
    }
}

/**
 * 특정 슬라이드로 직접 이동 (선택적 기능)
 * @param {number} slideNumber - 이동할 슬라이드 번호
 */
function goToSlide(slideNumber) {
    if (slideNumber >= 1 && slideNumber <= totalSlides) {
        currentSlide = slideNumber;
        showSlide(currentSlide);
    }
}

// 외부에서 사용할 수 있도록 전역으로 노출 (선택사항)
window.PresentationController = {
    nextSlide,
    prevSlide,
    goToSlide,
    goHome,
    getCurrentSlide: () => currentSlide,
    getTotalSlides: () => totalSlides
};