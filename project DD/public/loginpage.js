// HTML에서 아이디, 비밀번호 입력창과 로그인 버튼 요소를 가져옵니다.
const idInput = document.querySelector('input[name="userid"]');
const passwordInput = document.querySelector('input[name="userpassword"]');
const loginButton = document.querySelector('.login');
// HTML에 id="logo-image"를 추가했으므로, 해당 이미지를 찾아 변수에 저장합니다.
const logoImage = document.getElementById('logo-image');


// 로그인 버튼에 '클릭' 이벤트를 감지하는 리스너를 추가합니다.
loginButton.addEventListener('click', async () => {

    // 사용자가 입력한 값을 변수에 저장합니다.
    const userid = idInput.value;
    const userpassword = passwordInput.value;

    // fetch API를 사용해 서버의 '/login-process'로 데이터를 보냅니다.
    try {
        const response = await fetch('/login-process', {
            method: 'POST', // HTTP 요청 방식
            headers: {
                'Content-Type': 'application/json', // 보내는 데이터의 형식
            },
            // 서버로 전송할 데이터를 JSON 문자열로 변환
            body: JSON.stringify({
                userid: userid,
                userpassword: userpassword
            })
        });

        // 서버로부터 받은 응답을 JSON 객체로 변환합니다.
        const result = await response.json();

        if (result.success) {
            // 서버가 성공 응답을 보냈을 경우
            alert(`환영합니다, ${result.user.MI_name}님!`);
            // 메인 페이지로 이동시킵니다.
            window.location.href = '/main';
        } else {
            // 서버가 실패 응답을 보냈을 경우
            alert(result.message);
        }

    } catch (error) {
        console.error('로그인 요청 중 오류 발생:', error);
        alert('로그인 처리 중 문제가 발생했습니다.');
    }
});


