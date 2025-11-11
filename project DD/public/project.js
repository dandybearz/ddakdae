// presentation.js

// 전역 변수
let currentSlide = 1;
// 슬라이드 개수를 6개 (001.png ~ 006.png)로 설정
const totalSlides = 6; 

// DOM 요소 참조
let slides, prevBtn, nextBtn, homeBtn, animationBtn, currentSlideSpan;

// DOM이 로드된 후 초기화
document.addEventListener('DOMContentLoaded', function () {
    // DOM 요소들 가져오기
    slides = document.querySelectorAll('.slide');
    prevBtn = document.getElementById('prevBtn');
    nextBtn = document.getElementById('nextBtn');
    homeBtn = document.getElementById('homeBtn');
    animationBtn = document.getElementById('animationBtn');
    currentSlideSpan = document.getElementById('currentSlide');
    const totalSlidesSpan = document.getElementById('totalSlides');

    // 슬라이드 개수 초기화
    totalSlidesSpan.textContent = totalSlides;

    // 초기화
    showSlide(currentSlide);

    // 이벤트 리스너 등록
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);
    homeBtn.addEventListener('click', goHome);

    // '🎬 애니메이션' 버튼 기능 (project2.html로 이동)
    animationBtn.addEventListener('click', () => {
        // 'project2.html'은 애니메이션/시연 페이지라고 가정
        window.location.href = 'project2.html'; 
    });

    // 키보드 네비게이션
    document.addEventListener('keydown', handleKeyPress);
});

/**
 * 특정 슬라이드를 보여주는 함수
 * @param {number} n - 보여줄 슬라이드 번호 (1부터 시작)
 */
function showSlide(n) {
    if (n < 1 || n > totalSlides) return;
    
    // 현재 슬라이드 업데이트
    currentSlide = n;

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
 * 홈 페이지로 이동 (loginpage.html)
 * (confirm() 경고창 제거하고 즉시 이동하도록 수정)
 */
function goHome() {
    window.location.href = 'loginpage.html';
}

/**
 * 키보드 입력 처리
 * @param {KeyboardEvent} e - 키보드 이벤트 객체
 */
function handleKeyPress(e) {
    switch (e.key) {
        case 'ArrowRight':
        case ' ': // 스페이스바
            e.preventDefault(); // 기본 동작 방지
            nextSlide();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            prevSlide();
            break;
        case 'Home':
            e.preventDefault();
            showSlide(1);
            break;
        case 'End':
            e.preventDefault();
            showSlide(totalSlides);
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
