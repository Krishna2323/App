import {act, render} from '@testing-library/react-native';

import type {ListItem} from '@components/SelectionList/types';
import TableDisplaySettingsPopoverComponent from '@components/Table/TableFilterBar/TableDisplaySettingsPopoverComponent';

import CONST from '@src/CONST';

import React from 'react';

type MockMenuItemFieldProps = {name: string; onPress: () => void};
type MockSelectionListProps = {onSelectRow: (item: ListItem) => void};
type MockSingleSelectPopupProps = {onChange: (item: {text: string; value: string} | null) => void; closeOverlay: () => void};

const mockMenuItemFields: Record<string, MockMenuItemFieldProps> = {};
const mockSelectionList: {current?: MockSelectionListProps} = {};
const mockSingleSelectPopup: {current?: MockSingleSelectPopupProps} = {};
const mockUpdateSorting = jest.fn();

jest.mock('@components/MenuItem/presets/MenuItemField', () => ({
    __esModule: true,
    default: (props: MockMenuItemFieldProps) => {
        mockMenuItemFields[props.name] = props;
        return null;
    },
}));

jest.mock('@components/SelectionList', () => ({
    __esModule: true,
    default: (props: MockSelectionListProps) => {
        mockSelectionList.current = props;
        return null;
    },
}));

jest.mock('@components/Search/FilterDropdowns/SingleSelectPopup', () => ({
    __esModule: true,
    default: (props: MockSingleSelectPopupProps) => {
        mockSingleSelectPopup.current = props;
        return null;
    },
}));

jest.mock('@components/Search/FilterDropdowns/BasePopup', () => ({
    __esModule: true,
    default: ({children}: {children: React.ReactNode}) => children,
}));

jest.mock('@components/Search/FilterComponents/ListFilterViewWrapper', () => ({
    __esModule: true,
    default: ({children}: {children: React.ReactNode}) => children,
}));

jest.mock('@components/Table/TableContext', () => ({
    useTableContext: () => ({
        columns: [
            {key: 'name', label: 'Name', sortable: true},
            {key: 'amount', label: 'Amount', sortable: true},
        ],
        activeSorting: {columnKey: 'name', order: 'asc'},
        initialSortColumn: 'name',
        initialSortOrder: 'asc',
        tableMethods: {updateSorting: mockUpdateSorting},
    }),
}));

jest.mock('@hooks/useLocalize', () => ({
    __esModule: true,
    default: () => ({translate: (key: string) => key}),
}));

describe('TableDisplaySettingsPopoverComponent', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('keeps the column picked in Sort by when Apply is pressed in Sort order', () => {
        // Given the Sort by list is open and a different column is picked without applying it
        const closeOverlay = jest.fn();
        render(<TableDisplaySettingsPopoverComponent closeOverlay={closeOverlay} />);
        act(() => mockMenuItemFields['search.display.sortBy'].onPress());
        act(() => mockSelectionList.current?.onSelectRow({keyForList: 'amount'}));

        // When the user opens Sort order and applies a new order, which closes the whole overlay
        act(() => mockMenuItemFields['search.display.sortOrder'].onPress());
        act(() => mockSingleSelectPopup.current?.onChange({text: 'desc', value: CONST.SEARCH.SORT_ORDER.DESC}));

        // Then both the picked column and the new order are committed, since there is no later Apply to commit the column
        expect(mockUpdateSorting).toHaveBeenCalledWith({columnKey: 'amount', order: CONST.SEARCH.SORT_ORDER.DESC});
    });
});
