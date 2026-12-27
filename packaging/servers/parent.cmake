# Add one file to the packaged server without patching its pinned source.
set(TELLHAND_PARENT "${CMAKE_CURRENT_LIST_DIR}/parent.cpp")
cmake_language(DEFER DIRECTORY "${CMAKE_SOURCE_DIR}" CALL target_sources
  ${TELLHAND_TARGET} PRIVATE "${TELLHAND_PARENT}")
