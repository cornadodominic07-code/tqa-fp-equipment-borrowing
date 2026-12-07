
*** Settings ***
Resource          secrets.robot
Documentation     M5 UI automation tests for the Laboratory Equipment Borrowing System.
Library           SeleniumLibrary
Library           DateTime
Test Setup        Open Login Page
Test Teardown     Run Keywords    Capture Page Screenshot    AND    Close All Browsers
*** Variables ***
${BASE_URL}          http://localhost:3000
${BROWSER}           Chrome

*** Keywords ***
Open Login Page
    Open Browser    ${BASE_URL}    ${BROWSER}
    Maximize Browser Window
    Wait Until Element Is Visible    id:loginForm    10s

Login As
    [Arguments]    ${email}    ${password}
    Input Text    id:email    ${email}
    Input Password    id:password    ${password}
    Click Button    xpath://form[@id="loginForm"]//button[@type="submit"]
    Wait Until Element Is Visible    id:appPage    10s

Navigate To Section
    [Arguments]    ${section}
    Wait Until Element Is Visible    id:appPage    10s
    Click Element    css:button[data-section="${section}"]
    Sleep    1s
    Wait Until Element Is Visible    id:${section}Section    10s

Logout User
    Click Button    id:logoutBtn
    Wait Until Element Is Visible    id:loginForm    10s

*** Test Cases ***
TC-UI01 Student Can Log In
    [Tags]    smoke
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Element Should Contain    id:userRole    Student

TC-UI02 Dashboard Displays Equipment Statistics
    [Tags]    smoke
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Element Should Be Visible    id:dashboardSection
    Element Should Contain    id:totalEquipment    10

TC-UI03 Student Can Open Equipment Inventory
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Click Element    css:button[data-section="equipment"]
    Wait Until Element Is Visible    id:equipmentSection    10s
    Element Should Be Visible    id:equipmentTable
    Page Should Contain    Desktop Computer

TC-UI04 Student Can Search Equipment
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Navigate To Section    equipment
    Clear Element Text    id:equipmentSearch
    Input Text    id:equipmentSearch    Projector
    Sleep    2s
    Element Should Contain    id:equipmentTable    Projector

TC-UI05 Student Can View Borrowing Records
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Navigate To Section    borrowings
    Element Should Be Visible    id:borrowingTable
    Element Should Be Visible    id:borrowFormPanel

TC-UI06 Student Borrowing Form Has Required Fields
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Navigate To Section    borrowings
    Element Should Be Visible    id:borrowEquipment
    Element Should Be Visible    id:borrowQuantity
    Element Should Be Visible    id:returnDate
    Element Should Be Visible    id:borrowPurpose

TC-UI07 Personnel Can Open Equipment Management
    [Tags]    smoke
    Login As    ${PERSONNEL_EMAIL}    ${PERSONNEL_PASSWORD}
    Navigate To Section    equipment
    Element Should Be Visible    id:showAddForm
    Element Should Be Enabled    id:showAddForm

TC-UI08 Personnel Can Open Add Equipment Form
    Login As    ${PERSONNEL_EMAIL}    ${PERSONNEL_PASSWORD}
    Navigate To Section    equipment
    Wait Until Element Is Visible    id:showAddForm    10s
    Execute JavaScript    document.getElementById('showAddForm').click()
    Wait Until Element Is Visible    id:equipmentForm    10s
    Element Should Contain    id:equipmentFormTitle    Add Equipment

TC-UI09 Logout Returns User To Login Page
    Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    Click Element    id:logoutBtn
    Wait Until Element Is Visible    id:loginForm    15s

TC-UI10 Equipment Search Handles Multiple Inputs
    [Template]    Search Equipment And Verify
    Desktop    Desktop Computer
    Keyboard    Keyboard
    Projector    Projector
    Webcam    Webcam

*** Keywords ***
Search Equipment And Verify
    [Arguments]    ${search_term}    ${expected_result}
    ${login_visible}=    Run Keyword And Return Status    Element Should Be Visible    id:loginForm
    IF    ${login_visible}
        Login As    ${STUDENT_EMAIL}    ${STUDENT_PASSWORD}
    END
    Navigate To Section    equipment
    Input Text    id:equipmentSearch    ${search_term}
    Wait Until Element Contains    id:equipmentTable    ${expected_result}    10s
