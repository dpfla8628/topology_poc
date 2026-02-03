<!-- 1. 노드 이동 문제 해결 -->
<template>
  <h1>Topology</h1>
  <VueFlow
    :nodes="filteredNodes"
    :edges="edges"
    class="basic-flow"
    :class="{ dark }"
    :node-types="nodeTypes"
    :edge-types="edgeTypes"
    :fit-view-on-init="true"
  >
    <Background pattern-color="#aaa" :gap="16" />
    <MiniMap />

    <Controls>
      <ControlButton title="Reset View" @click="resetViewport">
        🔄
      </ControlButton>
      <ControlButton title="Toggle Dark Mode" @click="toggleDarkMode">
        {{ dark ? "🌙" : "☀️" }}
      </ControlButton>
    </Controls>

    <template #node-custom="nodeProps">
      <CustomNode
        :label="nodeProps.data.label"
        :type="nodeProps.data.type"
        :status="nodeProps.data.status"
      />
    </template>

    <template #node-group="nodeProps">
      <div class="group-node-wrapper">
        {{ nodeProps.data.label }}
      </div>
    </template>

    <template #edge-custom="customEdgeProps">
      <CustomEdge :id="customEdgeProps.id" :data="customEdgeProps.data" />
    </template>
  </VueFlow>
</template>

<script setup>
import { ref, computed, onMounted, watch, defineComponent } from "vue";
import { VueFlow, useVueFlow } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { Controls, ControlButton } from "@vue-flow/controls";
import { MiniMap } from "@vue-flow/minimap";
import CustomNode from "./components/CustomNode.vue";
import CustomEdge from "./components/CustomEdge.vue";
import mockData from "@/data/mockData.json";

const { onConnect, addEdges, setViewport, setNodes, setEdges } = useVueFlow();

const nodes = ref([]);
const edges = ref([]);
const dark = ref(false);

const nodeTypes = {
  custom: CustomNode,
  group: "node-group",
};
const edgeTypes = {
  custom: CustomEdge,
};

// 그룹 간 간격 및 노드 간 간격 확대
const groupSpacing = { x: 800, y: 800 };
const nodeSpacing = { x: 300, y: 300 };

// 상수값을 변수로 선언하여 나중에 쉽게 수정할 수 있도록 함
const MIN_WIDTH = 600; // 그룹 박스의 최소 너비
const MIN_HEIGHT = 400; // 그룹 박스의 최소 높이
const PADDING = { x: 100, y: 100 }; // 그룹의 여백 (padding) 값, x, y 방향으로 각각 100px
const NODE_SPACING = nodeSpacing; // 외부에서 정의된 nodeSpacing 값, 노드 간의 간격

const NODE_PADDING = { left: 10, top: 80 }; // 그룹 내 노드 간의 패딩
const INDEPENDENT_NODE_X_START = 2500; // 독립 노드 시작 X 위치
const INDEPENDENT_NODE_Y_START = 100; // 독립 노드 시작 Y 위치
const MAX_NODE_X = 500; // 최대 노드 X 위치 (이후 Y축으로 이동)
const MAX_INDEPENDENT_X = 3500; // 독립 노드의 최대 X 위치

// 상수값 설정 (노드 위치 보정 및 경계 계산에 사용)
const NODE_MIN_X = 0;
const NODE_MIN_Y = 0;

const { onNodeDrag } = useVueFlow();

// 노드 드래그 처리
onNodeDrag(({ event, node }) => {
  // 드래그된 노드와 일치하는 노드를 찾음
  const targetNode = nodes.value.find((n) => n.id === node.id);

  if (targetNode) {
    if (targetNode.parentNode) {
      // 그룹 노드에 속한 경우 (그룹에 속한 노드 처리)
      const parentNode = nodes.value.find(
        (n) => n.id === targetNode.parentNode,
      );

      if (parentNode) {
        // 그룹 노드의 현재 크기를 가져옴
        let groupWidth = parseInt(parentNode.style.width);
        let groupHeight = parseInt(parentNode.style.height);

        // 드래그된 노드가 그룹 너비 및 높이를 넘지 않도록 조정
        if (node.position.x + NODE_SPACING.x > groupWidth) {
          groupWidth = node.position.x + NODE_SPACING.x; // 새로운 너비 계산
        }
        if (node.position.y + NODE_SPACING.y > groupHeight) {
          groupHeight = node.position.y + NODE_SPACING.y; // 새로운 높이 계산
        }

        // 그룹의 크기를 최소 너비/높이와 비교하여 업데이트
        parentNode.style.width = `${Math.max(MIN_WIDTH, groupWidth)}px`;
        parentNode.style.height = `${Math.max(MIN_HEIGHT, groupHeight)}px`;

        // 노드의 위치를 그룹 영역 내로 제한
        targetNode.position.x = Math.max(
          0,
          Math.min(groupWidth - NODE_SPACING.x, node.position.x),
        );
        targetNode.position.y = Math.max(
          0,
          Math.min(groupHeight - NODE_SPACING.y, node.position.y),
        );
      }
    } else {
      // 그룹에 속하지 않은 단일 노드 처리
      targetNode.position.x = node.position.x;
      targetNode.position.y = node.position.y;
    }
  }

  // 상태 강제 반영
  setNodes([...nodes.value]);
});

// watch 함수는 nodes 값이 변경될 때마다 실행됨
watch(
  () => nodes.value.map((node) => node.position), // nodes의 position 값이 변경되면 트리거
  () => {
    // 중복을 제거한 그룹 ID 목록을 가져옴
    const groupIds = [
      ...new Set(nodes.value.map((node) => node.parentNode).filter(Boolean)),
    ];

    // 각 그룹별로 크기를 조정
    groupIds.forEach((groupId) => {
      // 해당 그룹에 속한 자식 노드들을 필터링
      const childNodes = nodes.value.filter(
        (node) => node.parentNode === groupId,
      );
      // 해당 그룹의 그룹 노드를 찾음
      const groupNode = nodes.value.find((node) => node.id === groupId);

      // 그룹 노드가 없거나 자식 노드가 없다면 작업을 중지
      if (!groupNode || !childNodes.length) return;

      // 자식 노드들의 위치에 따라 그룹 크기를 계산
      const groupDimensions = calculateGroupDimensions(childNodes);

      // 계산된 크기를 그룹 노드에 적용
      groupNode.data.width = `${groupDimensions.width}px`; // 너비 설정
      groupNode.data.height = `${groupDimensions.height}px`; // 높이 설정
      groupNode.style.width = `${groupDimensions.width}px`; // CSS 스타일로 너비 설정
      groupNode.style.height = `${groupDimensions.height}px`; // CSS 스타일로 높이 설정
    });

    // 노드와 엣지의 상태를 강제로 반영
    setNodes([...nodes.value]);
    setEdges([...edges.value]);
  },
  { deep: true }, // deep: true로 설정하여 중첩된 객체의 변경도 감지
);

// 그룹 크기 계산을 담당하는 함수
function calculateGroupDimensions(childNodes) {
  if (childNodes.length === 1) {
    // 자식 노드가 하나일 때, 해당 노드의 위치를 기준으로 크기를 계산
    const node = childNodes[0];
    return {
      // 최소 너비와 높이를 고려하여 그룹의 크기를 계산
      width: Math.max(MIN_WIDTH, node.position.x + NODE_SPACING.x + PADDING.x),
      height: Math.max(
        MIN_HEIGHT,
        node.position.y + NODE_SPACING.y + PADDING.y,
      ),
    };
  } else {
    // 자식 노드가 여러 개일 때, 자식들의 최소 및 최대 위치 값을 기반으로 그룹 크기를 계산
    const minX = Math.min(...childNodes.map((node) => node.position.x)); // 자식 노드들의 최소 X 값
    const minY = Math.min(...childNodes.map((node) => node.position.y)); // 자식 노드들의 최소 Y 값
    const maxX = Math.max(...childNodes.map((node) => node.position.x)); // 자식 노드들의 최대 X 값
    const maxY = Math.max(...childNodes.map((node) => node.position.y)); // 자식 노드들의 최대 Y 값

    return {
      // 최소 너비와 높이를 고려하고, 자식들의 최소/최대 위치를 기반으로 크기 계산
      width: Math.max(MIN_WIDTH, maxX - minX + NODE_SPACING.x),
      height: Math.max(MIN_HEIGHT, maxY - minY + NODE_SPACING.y),
    };
  }
}

// 데이터 로딩 함수
const loadData = () => {
  let groupPosition = { x: 100, y: 100 };

  // 그룹 노드 추가
  mockData.groups.forEach((group) => {
    addGroupNode(group, groupPosition);

    // 그룹 내 노드 추가
    let nodeX = NODE_PADDING.left;
    let nodeY = NODE_PADDING.top;

    const groupNodes = mockData.nodes.filter(
      (node) => node.group_id === group.group_id,
    );
    groupNodes.forEach((node) => {
      addNode(node, nodeX, nodeY, group.group_id);
      nodeX += nodeSpacing.x;

      if (nodeX > MAX_NODE_X) {
        nodeX = NODE_PADDING.left;
        nodeY += nodeSpacing.y;
      }
    });

    // 그룹 간 간격 조정
    groupPosition.x += groupSpacing.x;
    if (groupPosition.x > 2400) {
      groupPosition.x = 100;
      groupPosition.y += groupSpacing.y;
    }
  });

  // 독립 노드 추가 (그룹에 포함되지 않은 노드들)
  let independentNodeX = INDEPENDENT_NODE_X_START;
  let independentNodeY = INDEPENDENT_NODE_Y_START;

  const independentNodes = mockData.nodes.filter(
    (node) =>
      !mockData.groups.some((group) => group.group_id === node.group_id),
  );
  independentNodes.forEach((node) => {
    addNode(node, independentNodeX, independentNodeY);
    independentNodeX += nodeSpacing.x;

    if (independentNodeX > MAX_INDEPENDENT_X) {
      independentNodeX = INDEPENDENT_NODE_X_START;
      independentNodeY += nodeSpacing.y;
    }
  });

  // 엣지 추가
  edges.value = mockData.edges.map((edge) => ({
    id: edge.edge_id,
    source: edge.source_node_id,
    target: edge.target_node_id,
    class: "normal-edge",
    label: edge.connection_type || "", // 기본값을 빈 문자열로 설정
  }));
};

// 그룹 노드 추가 함수
function addGroupNode(group, position) {
  nodes.value.push({
    id: group.group_id,
    type: "group",
    data: { label: group.group_name },
    position: { x: position.x, y: position.y },
    extent: "parent",
    style: {
      backgroundColor: "rgba(16, 185, 129, 0.1)",
      border: "2px solid rgba(16, 185, 129, 0.8)",
      width: `${MIN_WIDTH}px`,
      height: `${MIN_HEIGHT}px`,
      padding: "10px",
    },
  });
}

// 일반 노드 추가 함수
function addNode(node, nodeX, nodeY, parentNodeId = null) {
  nodes.value.push({
    id: node.resource_id,
    type: "custom",
    data: {
      label: node.resource_name,
      type: node.resource_type,
      status: node.status,
    },
    position: { x: nodeX, y: nodeY },
    parentNode: parentNodeId,
  });
}

// onConnect 핸들러
onConnect((connection) => {
  // 엣지 추가
  addEdges(connection);

  // 연결된 노드들 찾기
  const targetNode = findNodeById(connection.target);
  const sourceNode = findNodeById(connection.source);

  if (targetNode && sourceNode) {
    // 부모 그룹 값이 다르면 targetNode에 부모 노드를 강제로 설정
    setParentNodeIfNeeded(targetNode, sourceNode);

    // 부모 그룹 경계 밖으로 나가지 않도록 targetNode 위치 보정
    adjustNodePosition(targetNode);
  }

  // 상태 강제 반영
  setNodes([...nodes.value]);
  setEdges([...edges.value]);
});

// ID로 노드를 찾는 함수
function findNodeById(nodeId) {
  return nodes.value.find((node) => node.id === nodeId);
}

// 부모 그룹 값이 다르면 targetNode에 부모 노드를 강제로 설정하는 함수
function setParentNodeIfNeeded(targetNode, sourceNode) {
  if (
    !targetNode.parentNode ||
    targetNode.parentNode !== sourceNode.parentNode
  ) {
    targetNode.parentNode = sourceNode.parentNode;
  }
}

// 부모 그룹 경계 밖으로 나가지 않도록 노드의 위치를 보정하는 함수
function adjustNodePosition(targetNode) {
  const parentNode = findNodeById(targetNode.parentNode);

  if (parentNode) {
    targetNode.position.x = Math.max(
      NODE_MIN_X,
      Math.min(
        parseInt(parentNode.style.width) - nodeSpacing.x,
        targetNode.position.x,
      ),
    );
    targetNode.position.y = Math.max(
      NODE_MIN_Y,
      Math.min(
        parseInt(parentNode.style.height) - nodeSpacing.y,
        targetNode.position.y,
      ),
    );
  }
}

onMounted(loadData);

const filteredNodes = computed(() =>
  nodes.value.filter((node) => !node.hidden),
);

function toggleDarkMode() {
  dark.value = !dark.value;
}

function resetViewport() {
  setViewport({ x: 0, y: 0, zoom: 1 });
}
</script>

<style scoped>
.group-node-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(16, 185, 129, 0.1);
  border: 2px solid rgba(16, 185, 129, 0.8);
  padding: 10px;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  border-radius: 8px;
}
</style>
