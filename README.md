# topology_dashboard_poc

전자 구성도를 그리기 위한 예시 대시보드 PoC입니다.  
노드와 엣지로 구성된 토폴로지를 시각화하고, 샘플 데이터를 수정해 화면에 반영할 수 있도록 구성되어 있습니다.  
처음 보는 사람도 바로 실행해볼 수 있도록 기본 데이터와 실행 방법을 포함합니다.

## What this is

- 전자 구성도(Topology) 시각화를 위한 프론트엔드 PoC
- `node`, `edge` 데이터로 구성된 대시보드 화면 렌더링
- 샘플 데이터 수정 → 화면 반영 흐름 확인 가능

## Data

node/edge 데이터를 수정하려면 `src/data/mockData.json`을 변경하세요.

## version

node 20

## Install the necessary dependencies

```
npm install @vue-flow/core @vue-flow/background @vue-flow/controls @vue-flow/minimap
npm install vite --save-dev
npm install @vitejs/plugin-vue --save-dev
npm install dagre
```

## Quick start

```
npm install
npm run dev
```

브라우저에서 출력된 로컬 주소로 접속하면 대시보드를 확인할 수 있습니다.

## Project reset & setup

```
rm -rf node_modules package-lock.json dist
npm cache clean --force
```

```
npm install
```

### Compile

```
npm run build
```

### Start

```
npm run dev
```

### Customize configuration

See [Configuration Reference](https://cli.vuejs.org/config/).
