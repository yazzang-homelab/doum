# 도움 소개 페이지

[도움](https://yazzang-homelab.github.io/doum/)을 소개하는 한 장짜리 페이지. 앱의 코드는 여기에 없다.

스크롤하면 내가 쓰는 창을 지나 **뒤**로 들어가고, 거기서 파란 포인터가 일한다. 끝에서 그 포인터가 아이콘이 된다. "소리로 둘러보기"는 말하면서 스스로 넘어가고, 사람이 스크롤하면 바로 비킨다.

```sh
npm ci
npm run dev      # http://127.0.0.1:8470
npm run build    # site/
npm run check    # 진짜 브라우저로 넓은 화면과 휴대폰을 훑고 눌러 본다. 그림은 shots/
```

`main`에 올리면 `.github/workflows/pages.yml`이 만들고, 확인하고, GitHub Pages에 올린다. 확인에서 걸리면 올라가지 않는다.

- **신청 받기:** 저장소 변수 `WAITLIST_URL`에 신청 양식의 주소를 넣으면 단추가 생긴다. 비어 있으면 "곧 모십니다"라고 나온다.
- **목소리:** `lines.json`의 대본을 `tools/voice.py`로 합성했다(Supertonic 3, 모델은 OpenRAIL-M). 사람의 목소리가 아니고, 페이지에도 그렇게 적었다.
- **글꼴:** Paperlogy(SIL OFL 1.1)에서 쓰는 글자만 담았다. 글을 고쳤으면 `tools/fonts.py`를 다시 돌린다.
- **3D:** three.js(MIT). WebGL이 없으면 글만 나온다. 동작 줄이기 설정을 따른다.
